import { parseDateKey, pragueNow } from "@/lib/dates";

export interface DayHours {
  closed: boolean;
  open: string;
  close: string;
}

/** Provozy statku, které jdou zavřít zvlášť. */
export const areas = ["restaurant", "pension", "events"] as const;
export type Area = (typeof areas)[number];

/** Výjimka pro konkrétní dny: svátky, dovolená, soukromá akce. */
export interface HoursException extends DayHours {
  id: string;
  from: string;
  to: string;
  note: string;
  /** Čeho se týká. Starší výjimky bez tohoto pole platí jen pro restauraci. */
  areas?: Area[];
}

export const exceptionAreas = (e: HoursException): Area[] => (e.areas?.length ? e.areas : ["restaurant"]);
const touches = (e: HoursException, area: Area) => exceptionAreas(e).includes(area);

export interface Hours {
  /** Pondělí až neděle. */
  week: DayHours[];
  exceptions: HoursException[];
  /** Dny, kdy nejde rezervovat (provoz ale běží): datum → čeho se to týká. */
  blocked?: Record<string, Area[]>;
}

/** Načtená provozní doba i s dny bez rezervací; bez uloženého týdne platí výchozí. */
export function normalizeHours(data: Partial<Hours> | null | undefined): Hours | null {
  if (!data) return null;
  const base = data.week?.length === 7 ? { week: data.week, exceptions: data.exceptions ?? [] } : null;
  if (!base && !data.blocked) return null;
  return { ...(base ?? defaultHours), blocked: data.blocked ?? {} };
}

/** Den, kdy se na daný provoz nedá rezervovat, i když je otevřeno. */
export const bookingBlocked = (hours: Hours | null | undefined, dateKey: string, area: Area) =>
  Boolean(hours?.blocked?.[dateKey]?.includes(area));

/** Provozní doba od majitelky. Platí, dokud ji někdo neuloží v administraci. */
export const defaultHours: Hours = {
  week: Array.from({ length: 7 }, (_, i) => ({ closed: i === 0, open: "11:00", close: "20:00" })),
  exceptions: [
    { id: "vanoce-2026", from: "2026-12-21", to: "2026-12-25", closed: true, open: "11:00", close: "20:00", note: "Vánoce", areas: ["restaurant"] },
  ],
};

export const emptyHours = defaultHours;

export function hoursForDate(hours: Hours, dateKey: string): DayHours & { exception?: HoursException } {
  // Nejkratší výjimka vyhrává, aby šlo uvnitř dovolené upravit jeden den.
  const exception = hours.exceptions
    .filter((e) => e.from <= dateKey && dateKey <= e.to && touches(e, "restaurant"))
    .sort((a, b) => parseDateKey(a.to).getTime() - parseDateKey(a.from).getTime() - (parseDateKey(b.to).getTime() - parseDateKey(b.from).getTime()))[0];
  if (exception) return { closed: exception.closed, open: exception.open, close: exception.close, exception };
  return hours.week[(parseDateKey(dateKey).getDay() + 6) % 7];
}

/** Budoucí výjimky. S `area` jen ty, které se toho provozu týkají. */
export function upcomingExceptions(hours: Hours, today = pragueNow().date, area?: Area) {
  return hours.exceptions
    .filter((e) => e.to >= today && (!area || touches(e, area)))
    .sort((a, b) => a.from.localeCompare(b.from));
}

/** Co je v daný den zavřené, i s důvodem. Restaurace se řídí i běžným týdnem. */
export interface Closure {
  area: Area;
  note: string;
  /** Mimořádné zavření z administrace, ne běžný zavírací den v týdnu. */
  special: boolean;
}

export function closuresOn(hours: Hours | null | undefined, dateKey: string): Closure[] {
  if (!hours) return [];
  return areas.flatMap((area): Closure[] => {
    if (area === "restaurant") {
      const day = hoursForDate(hours, dateKey);
      return day.closed ? [{ area, note: day.exception?.note ?? "", special: Boolean(day.exception) }] : [];
    }
    const exception = hours.exceptions.find((e) => e.closed && e.from <= dateKey && dateKey <= e.to && touches(e, area));
    return exception ? [{ area, note: exception.note, special: true }] : [];
  });
}

/** Nejde rezervovat: buď je zavřeno, nebo je den zablokovaný v kalendáři. */
export const isClosed = (hours: Hours | null | undefined, dateKey: string, area: Area) =>
  bookingBlocked(hours, dateKey, area) || closuresOn(hours, dateKey).some((c) => c.area === area);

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
