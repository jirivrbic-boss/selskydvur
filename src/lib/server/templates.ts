import "server-only";
import { createTranslator } from "next-intl";
import { getSiteMessages } from "@/i18n/messages";
import { contact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { localize } from "@/lib/localized";
import { getPension } from "@/lib/server/public-data";
import type { Locale } from "@/i18n/config";
import type { ReservationDoc, ReservationTerms } from "@/types/firestore";

export type ReservationMail = "received" | "confirmed" | "offer" | "declined";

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
