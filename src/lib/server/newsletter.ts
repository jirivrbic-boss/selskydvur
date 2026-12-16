import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import { ApiError, db } from "@/lib/server/admin";
import { sendMail } from "@/lib/server/mail";
import { siteUrl } from "@/lib/server/site-url";
import { newsletterConfirmMail, newsletterMail } from "@/lib/server/templates";
import type { Locale } from "@/i18n/config";
import type { NewsDoc } from "@/types/firestore";

/** Nejvýš tolik e-mailů newsletteru za libovolnou hodinu, aby schránky statek nebraly jako rozesílače spamu. */
export const HOURLY_LIMIT = 20;
const HOUR = 60 * 60_000;

export type SubscriberStatus = "pending" | "active" | "unsubscribed";

const subscribers = () => db().collection("subscribers");
const campaigns = () => db().collection("newsletters");
const throttle = () => db().collection("newsletterState").doc("throttle");

/** Jedna adresa = jeden záznam, i když se někdo přihlásí víckrát. */
const subscriberId = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);

/**
 * Přihlášení k odběru. Odběr začne až po kliknutí na odkaz v e-mailu (dvojí souhlas),
 * takže nikdo nemůže přihlásit cizí adresu.
 */
export async function subscribe(email: string, locale: Locale, consentText: string) {
  const ref = subscribers().doc(subscriberId(email));
  const saved = await ref.get();
  // Kdo už odebírá, nic nového nedostane. Odpověď je stejná, aby nešlo zjišťovat, kdo je přihlášený.
  if (saved.get("status") === "active") return;
  const token: string = saved.get("token") ?? randomBytes(24).toString("hex");
  await ref.set(
    { email: email.trim(), locale, status: "pending", token, consentText, consentAt: FieldValue.serverTimestamp() },
    { merge: true }
  );
  const mail = await newsletterConfirmMail(locale, `${siteUrl()}/${locale}/newsletter?potvrdit=${token}`);
  await sendMail({ to: email.trim(), ...mail, heading: true, auto: true, look: { tone: "subscribe", locale } });
}

async function byToken(token: string) {
  if (!/^[a-f0-9]{48}$/.test(token)) throw new ApiError(404, "not-found");
  const snap = await subscribers().where("token", "==", token).limit(1).get();
  if (snap.empty) throw new ApiError(404, "not-found");
  return snap.docs[0].ref;
}

export async function confirmSubscription(token: string) {
  const ref = await byToken(token);
  await ref.update({ status: "active", confirmedAt: FieldValue.serverTimestamp(), unsubscribedAt: FieldValue.delete() });
}

/** Odhlášení zadáním e-mailu na webu. Neprozradí, jestli adresa odebírala. */
export async function unsubscribeEmail(email: string) {
  const ref = subscribers().doc(subscriberId(email));
  if ((await ref.get()).exists) await ref.update({ status: "unsubscribed", unsubscribedAt: FieldValue.serverTimestamp() });
}

export async function unsubscribe(token: string) {
  const ref = await byToken(token);
  await ref.update({ status: "unsubscribed", unsubscribedAt: FieldValue.serverTimestamp() });
}

/**
 * Oprava adresy nebo stavu z administrace. Záznam je uložený pod otiskem e-mailu, proto se
 * při změně adresy přestěhuje. Znovu zapnout jde jen odběr, který host kdysi sám potvrdil.
 */
export async function updateSubscriber(id: string, change: { email?: string; status?: "active" | "unsubscribed" }) {
  const ref = subscribers().doc(id);
  const saved = await ref.get();
  if (!saved.exists) throw new ApiError(404, "not-found");
  if (change.status === "active" && !saved.get("confirmedAt")) throw new ApiError(409, "not-confirmed");
  const status =
    change.status === "active"
      ? { status: "active", unsubscribedAt: FieldValue.delete() }
      : change.status === "unsubscribed"
        ? { status: "unsubscribed", unsubscribedAt: FieldValue.serverTimestamp() }
        : {};

  const email = change.email?.trim();
  if (!email || email.toLowerCase() === String(saved.get("email")).toLowerCase()) {
    if (Object.keys(status).length || email) await ref.update({ ...status, ...(email && { email }) });
    return;
  }
  const target = subscribers().doc(subscriberId(email));
  await db().runTransaction(async (tx) => {
    if ((await tx.get(target)).exists) throw new ApiError(409, "subscriber-exists");
    tx.set(target, { ...saved.data(), ...status, email, emailChangedAt: FieldValue.serverTimestamp() });
    tx.delete(ref);
  });
}

/** Rozeslání novinky všem potvrzeným odběratelům. E-maily odcházejí po dávkách v runBatch. */
export async function startCampaign(newsId: string, by: string) {
  const news = await db().collection("news").doc(newsId).get();
  if (!news.exists) throw new ApiError(404, "not-found");
  const active = await subscribers().where("status", "==", "active").select().get();
  if (active.empty) throw new ApiError(409, "no-subscribers");
  const title = (news.get("title") as NewsDoc["title"])?.cs ?? "";
  await campaigns().add({
    newsId,
    title,
    total: active.size,
    queue: active.docs.map((d) => d.id),
    sent: 0,
    failed: 0,
    status: "sending",
    by,
    createdAt: FieldValue.serverTimestamp(),
  });
  return runBatch();
}

/**
 * Pošle další dávku nejstaršího rozesílání. Smí ji spustit kdokoliv (cron, administrace),
 * strop HOURLY_LIMIT za posledních 60 minut hlídá transakce, takže častější volání nic nepokazí.
 */
export async function runBatch() {
  const sending = await campaigns().where("status", "==", "sending").get();
  if (sending.empty) return { sent: 0, waiting: false };
  const created = (doc: (typeof sending.docs)[number]) => (doc.get("createdAt") as Timestamp | null)?.toMillis() ?? 0;
  const oldest = sending.docs.sort((a, b) => created(a) - created(b))[0].ref;

  const now = Date.now();
  const claim = await db().runTransaction(async (tx) => {
    const [limits, campaign] = await Promise.all([tx.get(throttle()), tx.get(oldest)]);
    const recent = ((limits.get("sentAt") as number[] | undefined) ?? []).filter((at) => at > now - HOUR);
    const room = HOURLY_LIMIT - recent.length;
    const queue = (campaign.get("queue") as string[]) ?? [];
    if (campaign.get("status") !== "sending" || room <= 0) return null;
    const ids = queue.slice(0, room);
    tx.set(throttle(), { sentAt: [...recent, ...ids.map(() => now)] });
    tx.update(oldest, { queue: queue.slice(ids.length), lastBatchAt: now });
    return { ids, newsId: campaign.get("newsId") as string, last: queue.length === ids.length };
  });
  if (!claim) return { sent: 0, waiting: true };

  const news = (await db().collection("news").doc(claim.newsId).get()).data() as Omit<NewsDoc, "id"> | undefined;
  const mails = new Map<Locale, Awaited<ReturnType<typeof newsletterMail>>>();
  let sent = 0;
  let failed = 0;
  for (const id of claim.ids) {
    const subscriber = (await subscribers().doc(id).get()).data();
    // Mezitím se odhlásil nebo novinka zmizela: nepošleme nic.
    if (!news || subscriber?.status !== "active") continue;
    const locale = (subscriber.locale ?? "cs") as Locale;
    if (!mails.has(locale)) mails.set(locale, await newsletterMail(news, locale));
    const ok = await sendMail({
      to: subscriber.email,
      ...mails.get(locale)!,
      heading: true,
      auto: true,
      look: { tone: "news", locale },
      listUnsubscribe: `${siteUrl()}/api/newsletter/odhlasit?t=${subscriber.token}`,
    });
    if (ok) sent++;
    else failed++;
  }
  await oldest.update({
    sent: FieldValue.increment(sent),
    failed: FieldValue.increment(failed),
    ...(claim.last && { status: "done", finishedAt: FieldValue.serverTimestamp() }),
  });
  return { sent, failed, waiting: !claim.last };
}
