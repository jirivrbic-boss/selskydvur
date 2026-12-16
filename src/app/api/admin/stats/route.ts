import { NextResponse } from "next/server";
import { FieldPath, type Timestamp } from "firebase-admin/firestore";
import { db, handler, requireAdmin } from "@/lib/server/admin";
import { pragueNow } from "@/lib/dates";
import type { StatsDay } from "@/lib/stats";

export const dynamic = "force-dynamic";

const DAY = 86_400_000;
const dateKey = (time: number) => pragueNow(new Date(time)).date;
const toTime = (value: unknown) => ((value as Timestamp | undefined)?.toMillis?.() ?? 0);

function sum<K extends string>(days: StatsDay[], pick: (d: StatsDay) => Partial<Record<K, number>> | undefined) {
  const total: Partial<Record<K, number>> = {};
  for (const day of days) for (const [key, n] of Object.entries(pick(day) ?? {}) as [K, number][]) total[key] = (total[key] ?? 0) + n;
  return Object.entries(total)
    .map(([key, count]) => ({ key, count: count as number }))
    .sort((a, b) => b.count - a.count);
}

/** Čísla pro Přehled: návštěvnost za 30 dní proti předchozím 30, rezervace za rok, zprávy a odběratelé. */
export const GET = handler(async (request) => {
  await requireAdmin(request);
  const now = Date.now();
  const store = db();

  const [statsSnap, firstStat, reservations, inquiries, subscribers] = await Promise.all([
    store.collection("stats").where(FieldPath.documentId(), ">=", dateKey(now - 59 * DAY)).get(),
    store.collection("stats").orderBy(FieldPath.documentId()).limit(1).get(),
    store.collection("reservations").where("createdAt", ">=", new Date(now - 400 * DAY)).get(),
    store.collection("inquiries").where("createdAt", ">=", new Date(now - 60 * DAY)).get().catch(() => null),
    store.collection("subscribers").where("status", "==", "active").count().get().catch(() => null),
  ]);

  const stats = new Map(statsSnap.docs.map((d) => [d.id, d.data() as StatsDay]));
  const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => dateKey(now - (to - 1 - i) * DAY));
  const current = range(0, 30);
  const previous = range(30, 60);
  const daysOf = (keys: string[]) => keys.map((k) => stats.get(k) ?? {});
  const total = (keys: string[], field: "views" | "visits") => daysOf(keys).reduce((n, d) => n + (d[field] ?? 0), 0);
  const last30 = daysOf(current);

  const rows = reservations.docs.map((d) => ({
    type: d.get("type") as string,
    status: d.get("status") as string,
    source: d.get("source") as string | undefined,
    created: toTime(d.get("createdAt")),
  }));
  const inPeriod = (created: number, from: number, to: number) => created > now - to * DAY && created <= now - from * DAY;
  const fromWeb = rows.filter((r) => r.source !== "admin");

  const [year, month] = pragueNow().date.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 12 + i, 1));
    return d.toISOString().slice(0, 7);
  });
  const monthOf = (time: number) => pragueNow(new Date(time)).date.slice(0, 7);

  const byType = (from: number, to: number) => {
    const counts: Record<string, number> = {};
    for (const r of rows) if (inPeriod(r.created, from, to)) counts[r.type] = (counts[r.type] ?? 0) + 1;
    return counts;
  };

  return NextResponse.json({
    measuredSince: firstStat.docs[0]?.id ?? null,
    days: current.map((date) => ({ date, visits: stats.get(date)?.visits ?? 0, views: stats.get(date)?.views ?? 0 })),
    visits: { now: total(current, "visits"), before: total(previous, "visits") },
    views: { now: total(current, "views"), before: total(previous, "views") },
    pages: sum(last30, (d) => d.pages),
    sources: sum(last30, (d) => d.sources),
    devices: sum(last30, (d) => d.devices),
    locales: sum(last30, (d) => d.locales),
    reservations: {
      now: fromWeb.filter((r) => inPeriod(r.created, 0, 30)).length,
      before: fromWeb.filter((r) => inPeriod(r.created, 30, 60)).length,
      byType: { now: byType(0, 30), before: byType(30, 60) },
      months: months.map((month) => {
        const of = rows.filter((r) => monthOf(r.created) === month);
        return {
          month,
          total: of.length,
          confirmed: of.filter((r) => r.status === "confirmed" || r.status === "completed").length,
        };
      }),
      decided: rows.filter((r) => inPeriod(r.created, 0, 90) && r.status !== "pending" && r.status !== "offered").length,
      confirmed: rows.filter((r) => inPeriod(r.created, 0, 90) && (r.status === "confirmed" || r.status === "completed")).length,
      waitingLong: rows.filter((r) => r.status === "pending" && r.created && r.created < now - 2 * DAY).length,
    },
    messages: inquiries
      ? {
          now: inquiries.docs.filter((d) => inPeriod(toTime(d.get("createdAt")), 0, 30)).length,
          before: inquiries.docs.filter((d) => inPeriod(toTime(d.get("createdAt")), 30, 60)).length,
        }
      : null,
    subscribers: subscribers?.data().count ?? 0,
  });
});
