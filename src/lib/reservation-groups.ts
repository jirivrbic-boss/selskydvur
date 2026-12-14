import { formatDay, nightsBetween } from "@/lib/dates";
import { localize } from "@/lib/localized";
import type { RoomType } from "@/lib/pension-data";
import type { ReservationTerms, ReservationType } from "@/types/firestore";

export const reservationGroups = {
  penzion: { title: "Rezervace penzionu", types: ["room"] },
  stoly: { title: "Rezervace stolů", types: ["table"] },
  akce: { title: "Svatby a akce", types: ["wedding", "event"] },
} satisfies Record<string, { title: string; types: ReservationType[] }>;

export type ReservationGroup = keyof typeof reservationGroups;

export const groupOf = (type: ReservationType): ReservationGroup =>
  type === "room" ? "penzion" : type === "table" ? "stoly" : "akce";

export const typeNames: Record<ReservationType, string> = {
  room: "Pokoj",
  table: "Stůl",
  wedding: "Svatba",
  event: "Akce",
};

export const mealNames: Record<string, string> = { breakfast: "Snídaně", halfBoard: "Polopenze", none: "Bez jídla" };
export const seatingNames: Record<string, string> = { inside: "Uvnitř", outside: "Venku" };

/** Den, podle kterého se rezervace řadí. */
export const startOf = (r: ReservationTerms) => r.checkIn ?? r.date ?? "";
export const endOf = (r: ReservationTerms) => r.checkOut ?? r.date ?? "";

export function describeDate(r: ReservationTerms) {
  if (r.checkIn && r.checkOut) {
    const nights = nightsBetween(r.checkIn, r.checkOut).length;
    return `${formatDay(r.checkIn, "cs")} – ${formatDay(r.checkOut, "cs")} (${nights} ${nights === 1 ? "noc" : nights < 5 ? "noci" : "nocí"})`;
  }
  return r.date ? [formatDay(r.date, "cs"), r.time].filter(Boolean).join(" v ") : "Bez termínu";
}

export function describeDetails(r: ReservationTerms, rooms: RoomType[]) {
  const room = rooms.find((type) => type.id === r.roomTypeId);
  return [
    r.guests && `${r.guests} os.`,
    room && `${r.rooms ?? 1}× ${localize(room.name, "cs").toLowerCase()}`,
    r.mealPlan && mealNames[r.mealPlan],
    r.arrival && `příjezd ${r.arrival}`,
    r.seating && seatingNames[r.seating],
    r.occasion,
  ].filter(Boolean);
}
