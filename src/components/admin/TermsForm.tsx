"use client";

import { Field } from "@/components/admin/AdminUi";
import { localize } from "@/lib/localized";
import type { RoomType } from "@/lib/pension-data";
import { mealNames, seatingNames } from "@/lib/reservation-groups";
import type { ReservationTerms, ReservationType } from "@/types/firestore";

const fieldsByType: Record<ReservationType, (keyof ReservationTerms)[]> = {
  room: ["checkIn", "checkOut", "roomTypeId", "rooms", "guests", "arrival", "mealPlan"],
  table: ["date", "time", "guests", "seating", "occasion"],
  wedding: ["date", "guests"],
  event: ["date", "guests"],
};

/** Jen údaje, které k druhu rezervace patří, prázdné jako null. */
export function pickTerms(type: ReservationType, r: ReservationTerms): ReservationTerms {
  return Object.fromEntries(fieldsByType[type].map((key) => [key, r[key] || null]).map(([k, v]) => [k, k === "guests" ? (v ?? 1) : v]));
}

export const emptyTerms = (type: ReservationType, rooms: RoomType[]): ReservationTerms => ({
  guests: type === "room" || type === "table" ? 2 : 30,
  ...(type === "room" && { rooms: 1, roomTypeId: rooms[0]?.id, mealPlan: "breakfast" }),
  ...(type === "table" && { seating: "inside" }),
});

export function TermsForm({ type, value, rooms, onChange }: {
  type: ReservationType;
  value: ReservationTerms;
  rooms: RoomType[];
  onChange: (value: ReservationTerms) => void;
}) {
  const set = (change: ReservationTerms) => onChange({ ...value, ...change });
  const text = (key: "date" | "time" | "checkIn" | "checkOut" | "arrival" | "occasion", kind: string, label: string, min?: string | null) => (
    <Field label={label}>
      <input type={kind} value={value[key] ?? ""} min={min ?? undefined} maxLength={120} onChange={(e) => set({ [key]: e.target.value || null })} className="field-input" />
    </Field>
  );
  const number = (key: "guests" | "rooms", label: string, max: number) => (
    <Field label={label}>
      <input type="number" inputMode="numeric" min={1} max={max} value={value[key] ?? ""} onChange={(e) => set({ [key]: Number(e.target.value) || undefined })} className="field-input" />
    </Field>
  );
  const select = (key: "roomTypeId" | "mealPlan" | "seating", label: string, options: [string, string][]) => (
    <Field label={label}>
      <select value={value[key] ?? ""} onChange={(e) => set({ [key]: e.target.value || null })} className="field-input">
        <option value="">Nevybráno</option>
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </Field>
  );

  return (
    <div className="grid grid-cols-2 gap-4">
      {type === "room" ? (
        <>
          {text("checkIn", "date", "Příjezd")}
          {text("checkOut", "date", "Odjezd", value.checkIn)}
          {select("roomTypeId", "Pokoj", rooms.map((r) => [r.id, localize(r.name, "cs")]))}
          {number("rooms", "Počet pokojů", 50)}
          {number("guests", "Počet osob", 200)}
          {text("arrival", "time", "Čas příjezdu")}
          {select("mealPlan", "Strava", Object.entries(mealNames))}
        </>
      ) : (
        <>
          {text("date", "date", "Datum")}
          {type === "table" && text("time", "time", "Čas")}
          {number("guests", "Počet osob", 500)}
          {type === "table" && select("seating", "Místo", Object.entries(seatingNames))}
          {type === "table" && text("occasion", "text", "Příležitost")}
        </>
      )}
    </div>
  );
}
