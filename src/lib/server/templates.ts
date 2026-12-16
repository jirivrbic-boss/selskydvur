import "server-only";
import { createTranslator } from "next-intl";
import { getSiteMessages } from "@/i18n/messages";
import { contact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { localize } from "@/lib/localized";
import { getPension } from "@/lib/server/public-data";
import { siteUrl } from "@/lib/server/site-url";
import type { Locale } from "@/i18n/config";
import type { Localized, ReservationDoc, ReservationTerms } from "@/types/firestore";

export type ReservationMail = "received" | "confirmed" | "offer" | "declined" | "cancelled";

async function translator(locale: Locale) {
  // Texty se skládají až za běhu (úpravy z administrace), proto bez typové kontroly klíčů.
  const messages = (await getSiteMessages(locale)) as Record<string, never>;
  return createTranslator({ locale, messages }) as unknown as (
    key: string,
    values?: Record<string, string | number>
  ) => string;
}

async function summary(r: ReservationTerms, locale: Locale, t: Awaited<ReturnType<typeof translator>>) {
  const { rooms } = await getPension();
  const room = rooms.find((type) => type.id === r.roomTypeId);
  const seating: Record<string, string> = { inside: "reservation.seatingInside", outside: "reservation.seatingOutside" };
  const meals: Record<string, string> = {
    breakfast: "reservation.mealBreakfast",
    halfBoard: "reservation.mealHalfBoard",
    none: "reservation.mealNone",
  };
  const lines: [string, string | number | null | undefined][] = [
    ["reservation.date", r.date && formatDay(r.date, locale)],
    ["reservation.time", r.time],
    ["reservation.checkIn", r.checkIn && formatDay(r.checkIn, locale)],
    ["reservation.checkOut", r.checkOut && formatDay(r.checkOut, locale)],
    ["reservation.roomType", room && `${r.rooms ?? 1}× ${localize(room.name, locale)}`],
    ["reservation.guests", r.guests],
    ["reservation.arrival", r.arrival],
    ["reservation.mealPlan", r.mealPlan && meals[r.mealPlan] && t(meals[r.mealPlan])],
    ["reservation.seating", r.seating && seating[r.seating] && t(seating[r.seating])],
    ["reservation.occasion", r.occasion],
  ];
  return lines.flatMap(([key, value]) => (value ? [`${t(key)}: ${value}`] : [])).join("\n");
}

/** Hotový text e-mailu v jazyce hosta. Znění jde měnit v administraci v Textech webu. */
export async function reservationMail(
  kind: ReservationMail,
  r: Omit<ReservationDoc, "id">,
  extra: { terms?: ReservationTerms; link?: string } = {}
) {
  const locale = r.locale ?? "cs";
  const t = await translator(locale);
  const values = {
    name: r.name,
    kind: t(`mail.kind.${r.type}`),
    summary: await summary({ ...r, ...extra.terms }, locale, t),
    link: extra.link ?? "",
    phone: contact.phone,
  };
  return {
    subject: t(`mail.${kind}.subject`, values),
    body: `${t(`mail.${kind}.body`, values)}\n\n${t("mail.signature")}`,
  };
}

export async function simpleMail(kind: "contactReceived" | "answer", locale: Locale, values: Record<string, string>) {
  const t = await translator(locale);
  const all = { phone: contact.phone, ...values };
  return {
    subject: t(`mail.${kind}.subject`, all),
    body: `${t(`mail.${kind}.body`, all)}\n\n${t("mail.signature")}`,
  };
}

export async function signature(locale: Locale) {
  return (await translator(locale))("mail.signature");
}

/** Prázdný e-mail k rezervaci: jen předmět a podpis. */
export async function blankMail(r: Omit<ReservationDoc, "id">) {
  const t = await translator(r.locale ?? "cs");
  return { subject: `Selský dvůr: ${t(`mail.kind.${r.type}`)}`, body: `\n\n${t("mail.signature")}` };
}

export async function czechSummary(r: ReservationTerms) {
  return summary(r, "cs", await translator("cs"));
}

/** Ukázky všech e-mailů hostům s vymyšlenou rezervací, aby šel vzhled a text zkontrolovat bez skutečné rezervace. */
export async function sampleMails(locale: Locale = "cs") {
  const { rooms } = await getPension();
  const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  const guest = { name: "Jana Nováková", email: "", phone: "", locale, status: "pending" as const, source: "web" as const, details: null };
  const room = { ...guest, type: "room" as const, checkIn: inDays(30), checkOut: inDays(32), roomTypeId: rooms[0]?.id, rooms: 1, guests: 2, mealPlan: "breakfast" as const, arrival: "16:00" };
  const table = { ...guest, type: "table" as const, date: inDays(10), time: "18:00", guests: 4, seating: "outside" as const, occasion: null };
  const wedding = { ...guest, type: "wedding" as const, date: inDays(120), guests: 60 };
  const event = { ...guest, type: "event" as const, date: inDays(45), guests: 25 };
  const reservations = [
    ["received", room],
    ["confirmed", table],
    ["offer", wedding],
    ["declined", event],
    ["cancelled", room],
  ] as const;
  const mails = await Promise.all(
    reservations.map(async ([kind, r]) => ({
      ...(await reservationMail(kind, r as unknown as Omit<ReservationDoc, "id">, kind === "offer" ? { link: `${siteUrl()}/${locale}/nabidka?ukazka` } : {})),
      look: { tone: kind, type: r.type, locale },
    }))
  );
  return [
    ...mails,
    { ...(await simpleMail("contactReceived", locale, {})), look: { tone: "contact" as const, locale } },
    {
      ...(await simpleMail("answer", locale, {
        question: "Můžeme přijet se psem?",
        answer: "Ano, pejsci jsou u nás vítaní na terase i v pokojích. Jen nám prosím dejte vědět předem.",
      })),
      look: { tone: "answer" as const, locale },
    },
  ];
}

export const freeTemplates = ["universal", "received", "confirmed", "declined", "cancelled", "contactReceived", "answer"] as const;
export type FreeTemplate = (typeof freeTemplates)[number];

const skeleton: Record<ReservationDoc["type"], string[]> = {
  table: ["reservation.date", "reservation.time", "reservation.guests", "reservation.seating"],
  room: ["reservation.checkIn", "reservation.checkOut", "reservation.roomType", "reservation.guests", "reservation.mealPlan"],
  wedding: ["reservation.date", "reservation.guests"],
  event: ["reservation.date", "reservation.guests"],
};

/**
 * Šablona pro ruční e-mail bez rezervace v systému. Místo údajů rezervace dostane
 * řádky s výpustkou, které správce doplní.
 */
export async function templateMail(template: FreeTemplate, type: ReservationDoc["type"], locale: Locale) {
  const t = await translator(locale);
  if (template === "universal") return { subject: "", body: `${greeting[locale]}\n\n\n\n${t("mail.signature")}` };
  if (template === "contactReceived") return simpleMail("contactReceived", locale, {});
  if (template === "answer") return simpleMail("answer", locale, { question: "…", answer: "…" });
  const values = {
    name: "",
    kind: t(`mail.kind.${type}`),
    summary: skeleton[type].map((key) => `${t(key)}: …`).join("\n"),
    link: "",
    phone: contact.phone,
  };
  return {
    subject: t(`mail.${template}.subject`, values),
    body: `${t(`mail.${template}.body`, values)}\n\n${t("mail.signature")}`,
  };
}

const greeting: Record<Locale, string> = { cs: "Dobrý den,", en: "Hello,", de: "Guten Tag," };

/** E-mail s novinkou pro odběratele newsletteru. */
export async function newsletterMail(news: { title: Localized; body: Localized }, locale: Locale) {
  const t = await translator(locale);
  return {
    subject: localize(news.title, locale),
    body: `${localize(news.body, locale)}\n\n${siteUrl()}/${locale}/aktuality\n\n${t("mail.signature")}`,
  };
}

export async function newsletterConfirmMail(locale: Locale, link: string) {
  const t = await translator(locale);
  return {
    subject: t("mail.newsletterConfirm.subject"),
    body: `${t("mail.newsletterConfirm.body", { link })}\n\n${t("mail.signature")}`,
  };
}
