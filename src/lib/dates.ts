/** Datum se všude předává jako text RRRR-MM-DD, aby ho neposouvala časová pásma. */
export const pad = (n: number) => n.toString().padStart(2, "0");

export function toDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDateKey(key: string) {
  return new Date(`${key}T12:00:00`);
}

export function addDays(key: string, days: number) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Noci pobytu: den odjezdu už se nepočítá. */
export function nightsBetween(from: string, to: string) {
  const nights: string[] = [];
  for (let day = from; day < to && nights.length < 400; day = addDays(day, 1)) nights.push(day);
  return nights;
}

/** Dnešek a čas na statku, ať je server nebo návštěvník kdekoliv. */
export function pragueNow(now = new Date()) {
  const text = now.toLocaleString("sv-SE", { timeZone: "Europe/Prague" });
  return { date: text.slice(0, 10), time: text.slice(11, 16) };
}

export function formatDay(dateKey: string, locale: string) {
  const date = parseDateKey(dateKey);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "numeric", year: "numeric" });
}

export function formatLongDay(dateKey: string, locale: string) {
  return parseDateKey(dateKey).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
}
