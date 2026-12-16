"use client";

import { nightsBetween } from "@/lib/dates";
import { isClosed, type Hours } from "@/lib/hours";
import { freeForStay } from "@/lib/occupancy";
import { defaultPension, type Pension } from "@/lib/pension-data";
import { useCollection, useDocument } from "@/lib/use-firestore";
import type { EventDoc, ReservationTerms, ReservationType, StayDoc } from "@/types/firestore";

/** Živá obsazenost pokojů a dnů pro rozhodování o rezervacích. */
export function useAvailability() {
  const stays = useCollection<StayDoc>("stays");
  const events = useCollection<EventDoc>("events");
  const pension = useDocument<Pension>("settings/pension");
  const hoursDoc = useDocument<Hours>("settings/hours");
  const hours = hoursDoc.data?.week?.length === 7 ? { week: hoursDoc.data.week, exceptions: hoursDoc.data.exceptions ?? [] } : null;
  const rooms = pension.data?.rooms?.length ? pension.data.rooms : defaultPension.rooms;
  const ready = stays.state === "ready" && events.state === "ready" && pension.state !== "loading";

  /** Věta o volnosti termínu. `ownId` je rezervace, která sama sobě nepřekáží. */
  function check(type: ReservationType, terms: ReservationTerms, ownId?: string): { ok: boolean; text: string } | null {
    if (!ready) return null;
    if (type === "room") {
      const room = rooms.find((r) => r.id === terms.roomTypeId);
      if (!room || !terms.checkIn || !terms.checkOut || terms.checkOut <= terms.checkIn) return null;
      const free = freeForStay(room, stays.items.filter((s) => s.id !== ownId), terms.checkIn, terms.checkOut);
      if (nightsBetween(terms.checkIn, terms.checkOut).some((night) => isClosed(hours, night, "pension"))) {
        return { ok: false, text: `Penzion má v tomto termínu zavřeno (Provozní doba). Volno by bylo ${free} z ${room.count} pokojů.` };
      }
      return { ok: free >= (terms.rooms ?? 1), text: `V termínu je volno ${free} z ${room.count} pokojů tohoto typu.` };
    }
    if (type === "table" || !terms.date) return null;
    if (isClosed(hours, terms.date, "events")) return { ok: false, text: "Na tento den máte svatby a akce zavřené (Provozní doba)." };
    const other = events.items.find((e) => e.date === terms.date && e.blocks && e.id !== ownId);
    return other ? { ok: false, text: `Tento den už je zabraný: ${other.title}.` } : { ok: true, text: "Den je v kalendáři volný." };
  }

  return { rooms, stays: stays.items, events: events.items, hours, check, state: events.state };
}
