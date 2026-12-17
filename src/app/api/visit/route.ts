import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { db } from "@/lib/server/admin";
import { pragueNow } from "@/lib/dates";
import { trackedPages, type TrackedPage, type TrafficSource } from "@/lib/stats";

const schema = z.object({
  path: z.string().max(300),
  referrer: z.string().max(500).default(""),
  entry: z.boolean().default(false),
});

const bots = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|monitor/i;

/** Hrubý strop na jedno spuštění serveru, aby jedna adresa nenafoukla čísla. Nic se neukládá. */
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > 60;
}

function pageOf(path: string): TrackedPage {
  const parts = path.split(/[?#]/)[0].split("/").filter(Boolean);
  if (["cs", "en", "de"].includes(parts[0])) parts.shift();
  const first = parts[0] ?? "home";
  return first in trackedPages ? (first as TrackedPage) : "other";
}

function sourceOf(referrer: string, ownHost: string): TrafficSource {
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "direct";
  }
  if (!host || host === ownHost) return "direct";
  if (/(^|\.)mapy\.(cz|com)$|maps\.google|maps\.app\.goo\.gl/.test(host) || referrer.includes("google.com/maps")) return "maps";
  if (/(^|\.)google\./.test(host)) return "google";
  if (/(^|\.)seznam\.cz$|(^|\.)search\.seznam/.test(host)) return "seznam";
  if (/(^|\.)bing\.com$/.test(host)) return "bing";
  if (/facebook\.com$|fb\.com$|fb\.me$|m\.facebook/.test(host)) return "facebook";
  if (/instagram\.com$/.test(host)) return "instagram";
  if (/booking\.com$/.test(host)) return "booking";
  if (/tripadvisor\./.test(host)) return "tripadvisor";
  return "other";
}

/**
 * Počítadlo návštěvnosti bez cookies: ukládá jen součty za den (kolik zobrazení, kterých
 * stránek, odkud lidé přišli, mobil nebo počítač). Žádnou adresu ani nic o konkrétním člověku.
 */
export async function POST(request: Request) {
  const agent = request.headers.get("user-agent") ?? "";
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 204 });
  if (Number(request.headers.get("content-length") ?? 0) > 2000) return new Response(null, { status: 204 });
  if (!agent || bots.test(agent)) return new Response(null, { status: 204 });
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (tooMany(ip)) return new Response(null, { status: 204 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 204 });
  const { path, referrer, entry } = parsed.data;
  const locale = path.match(/^\/(cs|en|de)(\/|$)/)?.[1] ?? "cs";
  const ownHost = new URL(request.url).hostname.replace(/^www\./, "");

  const day: Record<string, unknown> = {
    views: FieldValue.increment(1),
    pages: { [pageOf(path)]: FieldValue.increment(1) },
  };
  if (entry) {
    day.visits = FieldValue.increment(1);
    day.sources = { [sourceOf(referrer, ownHost)]: FieldValue.increment(1) };
    day.devices = { [/Mobi|Android|iPhone|iPad/i.test(agent) ? "mobile" : "desktop"]: FieldValue.increment(1) };
    day.locales = { [locale]: FieldValue.increment(1) };
  }
  try {
    await db().collection("stats").doc(pragueNow().date).set(day, { merge: true });
  } catch (error) {
    console.warn("visit", error);
  }
  return new Response(null, { status: 204 });
}
