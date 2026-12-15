import { parseDateKey, pragueNow } from "@/lib/dates";

export interface DayHours {
  closed: boolean;
  open: string;
  close: string;
}

/** Výjimka pro konkrétní dny: svátky, dovolená, soukromá akce. */
export interface HoursException extends DayHours {
  id: string;
  from: string;
  to: string;
  note: string;
}

export interface Hours {
  /** Pondělí až neděle. */
  week: DayHours[];
  exceptions: HoursException[];
}

/** Provozní doba od majitelky. Platí, dokud ji někdo neuloží v administraci. */
export const defaultHours: Hours = {
  week: Array.from({ length: 7 }, (_, i) => ({ closed: i === 0, open: "11:00", close: "20:00" })),
  exceptions: [
    { id: "vanoce-2026", from: "2026-12-21", to: "2026-12-25", closed: true, open: "11:00", close: "20:00", note: "Vánoce" },
  ],
};

export const emptyHours = defaultHours;

export function hoursForDate(hours: Hours, dateKey: string): DayHours & { exception?: HoursException } {
  // Nejkratší výjimka vyhrává, aby šlo uvnitř dovolené upravit jeden den.
  const exception = hours.exceptions
    .filter((e) => e.from <= dateKey && dateKey <= e.to)
    .sort((a, b) => parseDateKey(a.to).getTime() - parseDateKey(a.from).getTime() - (parseDateKey(b.to).getTime() - parseDateKey(b.from).getTime()))[0];
  if (exception) return { closed: exception.closed, open: exception.open, close: exception.close, exception };
  return hours.week[(parseDateKey(dateKey).getDay() + 6) % 7];
}

export function upcomingExceptions(hours: Hours, today = pragueNow().date) {
  return hours.exceptions.filter((e) => e.to >= today).sort((a, b) => a.from.localeCompare(b.from));
}

/** Časy po půl hodině, poslední hodinu před zavřením už se stůl nenabízí. */
export function tableTimes(day: DayHours) {
  if (day.closed) return [];
  const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const times: string[] = [];
  for (let m = minutes(day.open); m <= minutes(day.close) - 60; m += 30) {
    times.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return times;
}
