import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, countLimit, db, handler, requireAdmin } from "@/lib/server/admin";
import { HOURLY_LIMIT, startCampaign, updateSubscriber } from "@/lib/server/newsletter";

export const maxDuration = 60;

const iso = (value: unknown) => (value && typeof value === "object" && "toDate" in value ? (value as { toDate: () => Date }).toDate().toISOString() : null);

/** Odběratelé a rozesílání. E-maily odběratelů vidí jen správce s oprávněním na aktuality. */
export const GET = handler(async (request) => {
  await requireAdmin(request, "news");
  const [people, sent] = await Promise.all([
    db().collection("subscribers").select("email", "status", "locale", "consentAt", "confirmedAt").get(),
    db().collection("newsletters").orderBy("createdAt", "desc").limit(10).select("title", "total", "sent", "failed", "status", "createdAt", "lastBatchAt", "queue").get(),
  ]);
  return NextResponse.json({
    hourlyLimit: HOURLY_LIMIT,
    subscribers: people.docs
      .map((d) => ({
        id: d.id,
        email: d.get("email"),
        status: d.get("status"),
        locale: d.get("locale"),
        since: iso(d.get("confirmedAt")) ?? iso(d.get("consentAt")),
        confirmed: Boolean(d.get("confirmedAt")),
      }))
      .sort((a, b) => (b.since ?? "").localeCompare(a.since ?? "")),
    campaigns: sent.docs.map((d) => ({
      id: d.id,
      title: d.get("title"),
      total: d.get("total"),
      sent: d.get("sent"),
      failed: d.get("failed"),
      left: (d.get("queue") as string[] | undefined)?.length ?? 0,
      status: d.get("status"),
      createdAt: iso(d.get("createdAt")),
      lastBatchAt: d.get("lastBatchAt") ?? null,
    })),
  });
});

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), newsId: z.string().min(1).max(60) }),
  z.object({ action: z.literal("cancel"), id: z.string().min(1).max(60) }),
  z.object({ action: z.literal("remove"), id: z.string().regex(/^[a-f0-9]{32}$/) }),
  z.object({
    action: z.literal("update"),
    id: z.string().regex(/^[a-f0-9]{32}$/),
    email: z.email().max(200).optional(),
    status: z.enum(["active", "unsubscribed"]).optional(),
  }),
]);

export const POST = handler(async (request) => {
  const session = await requireAdmin(request, "news");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;
  if (input.action === "start") await countLimit("admin-newsletter", 5, 24 * 60);
  if (input.action === "start") return NextResponse.json({ ok: true, ...(await startCampaign(input.newsId, session.email)) });
  if (input.action === "cancel") {
    await db().collection("newsletters").doc(input.id).update({ status: "cancelled", queue: [] });
    return NextResponse.json({ ok: true });
  }
  if (input.action === "update") {
    await updateSubscriber(input.id, { email: input.email, status: input.status });
    return NextResponse.json({ ok: true });
  }
  // Smazání adresy na žádost odběratele (právo být zapomenut).
  await db().collection("subscribers").doc(input.id).delete();
  return NextResponse.json({ ok: true });
});
