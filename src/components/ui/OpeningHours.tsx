import { getTranslations } from "next-intl/server";
import { formatDay } from "@/lib/dates";
import { upcomingExceptions, type DayHours, type Hours } from "@/lib/hours";
import { getHours } from "@/lib/server/public-data";

/** Provozní doba z administrace. Dokud ji nikdo nevyplní, nezobrazí se nic. */
export async function OpeningHours({ locale, className = "" }: { locale: string; className?: string }) {
  const [t, hours] = await Promise.all([getTranslations("common"), getHours()]);
  if (!hours) return null;

  return (
    <div className={className}>
      <h2 className="mb-3 text-3xl font-semibold">{t("openingHours")}</h2>
      <HoursTable hours={hours} locale={locale} />
    </div>
  );
}

const same = (a: DayHours, b: DayHours) =>
  a.closed === b.closed && (a.closed || (a.open === b.open && a.close === b.close));

/** Po sobě jdoucí stejné dny se sloučí: „po – pá 11:00–21:00“. */
export async function HoursTable({ hours, locale, compact }: { hours: Hours; locale: string; compact?: boolean }) {
  const t = await getTranslations("common");
  const dayName = (i: number) => new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: compact ? "short" : "long" });
  const span = (d: DayHours) => (d.closed ? t("closed") : `${d.open}–${d.close}`);
  const groups = hours.week.reduce<{ from: number; to: number; day: DayHours }[]>((list, day, i) => {
    const last = list.at(-1);
    if (last && same(last.day, day)) last.to = i;
    else list.push({ from: i, to: i, day });
    return list;
  }, []);
  const changes = upcomingExceptions(hours, undefined, "restaurant").slice(0, compact ? 2 : 10);

  return (
    <div className={compact ? "text-cream/85" : "text-lg"}>
      <dl>
        {groups.map(({ from, to, day }) => (
          <div key={from} className={compact ? "flex gap-3" : "flex justify-between gap-6 border-b border-wood-light/50 py-2"}>
            <dt className={compact ? "min-w-16" : "first-letter:uppercase"}>
              {from === to ? dayName(from) : `${dayName(from)} – ${dayName(to)}`}
            </dt>
            <dd className={compact ? "" : "font-semibold"}>{span(day)}</dd>
          </div>
        ))}
      </dl>
      {changes.length > 0 && (
        <div className={compact ? "mt-2" : "mt-5 rounded-md bg-ochre-light p-4"}>
          <p className="font-semibold">{t("changedHours")}</p>
          <ul>
            {changes.map((e) => (
              <li key={e.id}>
                {e.from === e.to ? formatDay(e.from, locale) : `${formatDay(e.from, locale)} – ${formatDay(e.to, locale)}`}: {span(e)}
                {e.note && `, ${e.note}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
