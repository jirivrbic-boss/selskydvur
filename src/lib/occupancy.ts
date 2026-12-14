import { nightsBetween } from "@/lib/dates";
import type { RoomType } from "@/lib/pension-data";
import type { EventDoc, ReservationDoc, StayDoc } from "@/types/firestore";

/** Kolik pokojů daného typu je v noci z `night` na další den volných. */
export function freeRooms(type: RoomType, stays: Omit<StayDoc, "id">[], night: string) {
  const taken = stays
    .filter((s) => s.roomTypeId === type.id && s.from <= night && night < s.to)
    .reduce((sum, s) => sum + s.rooms, 0);
  return Math.max(0, type.count - taken);
}

/** Nejmenší počet volných pokojů během celého pobytu. */
export function freeForStay(type: RoomType, stays: Omit<StayDoc, "id">[], from: string, to: string) {
  return Math.min(type.count, ...nightsBetween(from, to).map((night) => freeRooms(type, stays, night)));
}

/** Zápis do veřejného kalendáře, který vznikne potvrzením rezervace. Neobsahuje osobní údaje. */
export function calendarEntry(r: Omit<ReservationDoc, "id">):
  | { collection: "stays"; data: Omit<StayDoc, "id"> }
  | { collection: "events"; data: Omit<EventDoc, "id"> }
  | null {
  if (r.status !== "confirmed" && r.status !== "completed") return null;
  if (r.type === "room" && r.checkIn && r.checkOut && r.roomTypeId) {
    return {
      collection: "stays",
      data: { from: r.checkIn, to: r.checkOut, roomTypeId: r.roomTypeId, rooms: r.rooms ?? 1 },
    };
  }
  if ((r.type === "wedding" || r.type === "event") && r.date) {
    return {
      collection: "events",
      data: {
        title: r.type === "wedding" ? "Svatba" : "Soukromá akce",
        date: r.date,
        kind: r.type === "wedding" ? "wedding" : "private",
        blocks: true,
      },
    };
  }
  return null;
}
