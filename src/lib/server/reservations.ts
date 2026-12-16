import "server-only";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { addDays, nightsBetween, pragueNow } from "@/lib/dates";
import { isClosed } from "@/lib/hours";
import { calendarEntry, freeForStay } from "@/lib/occupancy";
import { ApiError, db, limitRecipient } from "@/lib/server/admin";
import { PUBLIC_TAG } from "@/lib/server/firestore-rest";
import { notifyOwner, sendMail, type MailLook } from "@/lib/server/mail";
import { getHours, getPension } from "@/lib/server/public-data";
import { siteUrl } from "@/lib/server/site-url";
import { czechSummary, reservationMail } from "@/lib/server/templates";
import type { MailLogEntry, ReservationDoc, ReservationTerms, ReservationType, StayDoc } from "@/types/firestore";

type Reservation = Omit<ReservationDoc, "id">;

// Jen skutečné dny: „2027-02-31“ by jinak rozbilo kalendář i administraci.
const day = z.iso.date();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** Jak daleko dopředu a na jak dlouho jde žádat z webu. */
const MAX_DAYS_AHEAD = 3 * 366;
const MAX_NIGHTS = 60;

export const termsSchema = z
  .object({
    date: day.nullable(),
    time: time.nullable(),
    guests: z.number().int().min(1).max(500),
    seating: z.enum(["inside", "outside"]).nullable(),
    occasion: z.string().trim().max(120).nullable(),
    checkIn: day.nullable(),
    checkOut: day.nullable(),
    arrival: time.nullable(),
    mealPlan: z.enum(["breakfast", "halfBoard", "none"]).nullable(),
    roomTypeId: z.string().max(60).nullable(),
    rooms: z.number().int().min(1).max(50).nullable(),
  })
  .partial();

export const localeSchema = z.enum(["cs", "en", "de"]);

export const contactSchema = {
  name: z.string().trim().min(2).max(100),
  email: z.email().max(150),
  phone: z.string().trim().min(6).max(30).regex(/^[+\d\s()/-]+$/),
};

export const reservationSchema = termsSchema.extend({
  type: z.enum(["table", "room", "wedding", "event"]),
  ...contactSchema,
  details: z.string().trim().max(3000).nullish(),
});

/** Povinné údaje podle druhu rezervace. */
export function checkTerms(type: ReservationType, terms: ReservationTerms, allowPast = false) {
  const today = pragueNow().date;
  const last = addDays(today, MAX_DAYS_AHEAD);
  if (type === "room") {
    if (!terms.checkIn || !terms.checkOut || !terms.roomTypeId || terms.checkOut <= terms.checkIn) {
      throw new ApiError(400, "invalid");
    }
    if (allowPast) return;
    if (terms.checkIn < today) throw new ApiError(400, "past");
    if (terms.checkIn > last || terms.checkOut > addDays(terms.checkIn, MAX_NIGHTS)) throw new ApiError(400, "invalid");
    return;
  }
  if (!terms.date || (type === "table" && !terms.time)) throw new ApiError(400, "invalid");
  if (allowPast) return;
  if (terms.date < today) throw new ApiError(400, "past");
  if (terms.date > last) throw new ApiError(400, "invalid");
}

async function isDayBlocked(date: string, exceptId?: string) {
  const snap = await db().collection("events").where("date", "==", date).get();
  return snap.docs.some((d) => d.id !== exceptId && d.data().blocks === true);
}

async function freeRoomsFor(terms: ReservationTerms, exceptId?: string) {
  const { rooms } = await getPension();
  const type = rooms.find((r) => r.id === terms.roomTypeId);
  if (!type) throw new ApiError(400, "invalid");
  const snap = await db().collection("stays").where("to", ">", terms.checkIn!).get();
  const stays = snap.docs.filter((d) => d.id !== exceptId).map((d) => d.data() as Omit<StayDoc, "id">);
  return freeForStay(type, stays, terms.checkIn!, terms.checkOut!);
}

/** Uloží rezervaci a podle jejího stavu srovná veřejný kalendář, obojí najednou. */
async function save(id: string, data: Partial<Reservation>, next: Reservation) {
  const batch = db().batch();
  batch.set(db().collection("reservations").doc(id), data, { merge: true });
  const entry = calendarEntry(next);
  for (const name of ["stays", "events"] as const) {
    const ref = db().collection(name).doc(id);
    if (entry?.collection === name) {
      batch.set(ref, name === "events" ? { ...entry.data, reservationId: id } : entry.data);
    } else {
      batch.delete(ref);
    }
  }
  await batch.commit();
  revalidateTag(PUBLIC_TAG);
}

export async function getReservation(id: string): Promise<Reservation> {
  const data = (await db().collection("reservations").doc(id).get()).data();
  if (!data) throw new ApiError(404, "not-found");
  return data as Reservation;
}

/** Pošle hostovi e-mail a poznamená ho k rezervaci, i když se odeslat nepodařilo. */
export async function mailGuest(id: string, to: string, mail: { subject: string; body: string }, auto = false, look?: MailLook) {
  const sent = await sendMail({ to, ...mail, auto, heading: true, look });
  const entry: MailLogEntry = { at: new Date().toISOString(), ...mail, sent };
  await db().collection("reservations").doc(id).update({ mails: FieldValue.arrayUnion(entry) });
  return sent;
}

export const adminLink = (type: ReservationType) =>
  `${siteUrl()}/cs/admin/rezervace/${type === "room" ? "penzion" : type === "table" ? "stoly" : "akce"}`;

const typeNames: Record<ReservationType, string> = { room: "Penzion", table: "Stůl", wedding: "Svatba", event: "Akce" };

async function notifyAbout(r: Reservation, headline: string) {
  const lines = [headline, await czechSummary(r), `${r.name}\n${r.phone}\n${r.email}`, r.details && `Zpráva: ${r.details}`, adminLink(r.type)];
  await notifyOwner(`${headline}: ${typeNames[r.type]}, ${r.name}`, lines.filter(Boolean).join("\n\n"), r.email);
}

/** Nová žádost z webu. Vrací práci, která má proběhnout až po odpovědi návštěvníkovi. */
export async function requestReservation(input: z.infer<typeof reservationSchema>, locale: z.infer<typeof localeSchema>) {
  checkTerms(input.type, input);
  const isEvent = input.type === "wedding" || input.type === "event";
  if (isEvent && (await isDayBlocked(input.date!))) {
    throw new ApiError(409, "date-taken");
  }
  // Zavřené dny z administrace: restaurace pro stoly, penzion pro noci, sál pro svatby a akce.
  const hours = await getHours();
  if (input.type === "table" && isClosed(hours, input.date!, "restaurant")) throw new ApiError(409, "closed");
  if (isEvent && isClosed(hours, input.date!, "events")) throw new ApiError(409, "closed");
  if (input.type === "room" && nightsBetween(input.checkIn!, input.checkOut!).some((night) => isClosed(hours, night, "pension"))) {
    throw new ApiError(409, "closed");
  }
  if (input.type === "room") await freeRoomsFor(input);
  await limitRecipient(input.email);

  const reservation: Reservation = { ...input, locale, status: "pending", source: "web" };
  const ref = db().collection("reservations").doc();
  await ref.set({ ...reservation, createdAt: FieldValue.serverTimestamp() });

  return async () => {
    // Do automatického e-mailu nepatří volný text z formuláře, jinak by šel zneužít k rozesílání spamu.
    const mail = await reservationMail("received", { ...reservation, occasion: null });
    const look = { tone: "received", type: reservation.type, locale } as const;
    await Promise.all([mailGuest(ref.id, input.email, mail, true, look), notifyAbout(reservation, "Nová rezervace ke schválení")]);
  };
}

/** Rezervace, kterou správce zapsal sám, například po telefonu. Rovnou platí. */
export async function createByAdmin(input: Omit<Reservation, "status">) {
  checkTerms(input.type, input, true);
  const reservation: Reservation = { ...input, status: "confirmed", source: "admin" };
  const ref = db().collection("reservations").doc();
  await save(ref.id, { ...reservation, createdAt: FieldValue.serverTimestamp() }, reservation);
}

export async function changeReservation(id: string, change: Partial<Reservation>) {
  const current = await getReservation(id);
  const next = { ...current, ...change };
  if (change.status === "confirmed" || change.status === "offered") checkTerms(next.type, next, true);
  await save(id, change, next);
  return next;
}

export async function deleteReservation(id: string) {
  const batch = db().batch();
  for (const name of ["reservations", "stays", "events"]) batch.delete(db().collection(name).doc(id));
  await batch.commit();
  revalidateTag(PUBLIC_TAG);
}

export const createOfferToken = () => randomBytes(24).toString("hex");
export const offerLink = (id: string, token: string, locale = "cs") => `${siteUrl()}/${locale}/nabidka?id=${id}&t=${token}`;

/** Nabídka pro hosta podle odkazu z e-mailu. */
export async function getOffer(id: string, token: string) {
  const current = await getReservation(id);
  const expected = Buffer.from(current.offer?.token ?? "");
  const given = Buffer.from(token);
  if (!expected.length || expected.length !== given.length || !timingSafeEqual(expected, given)) {
    throw new ApiError(404, "not-found");
  }
  return current;
}

/** Host nabídku přijal nebo odmítl. */
export async function answerOffer(id: string, token: string, accept: boolean) {
  const current = await getOffer(id, token);
  if (current.status !== "offered") throw new ApiError(409, "already-answered");

  if (!accept) {
    await changeReservation(id, { status: "cancelled" });
    return () => notifyAbout({ ...current, ...current.offer!.terms }, "Host odmítl nabídku");
  }

  const next = { ...current, ...current.offer!.terms };
  checkTerms(next.type, next);
  const taken =
    next.type === "room"
      ? (await freeRoomsFor(next, id)) < (next.rooms ?? 1)
      : next.type !== "table" && (await isDayBlocked(next.date!, id));
  if (taken) throw new ApiError(409, "date-taken");

  const confirmed = await changeReservation(id, { ...current.offer!.terms, status: "confirmed" });
  return async () => {
    const mail = await reservationMail("confirmed", confirmed);
    const look = { tone: "confirmed", type: confirmed.type, locale: confirmed.locale } as const;
    await Promise.all([mailGuest(id, confirmed.email, mail, false, look), notifyAbout(confirmed, "Host přijal nabídku")]);
  };
}
