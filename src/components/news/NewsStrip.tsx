import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { TodayHours } from "@/components/news/TodayHours";
import { addDays, formatDay, pragueNow } from "@/lib/dates";
import { upcomingExceptions } from "@/lib/hours";
import { localize } from "@/lib/localized";
import { getHours, getNews } from "@/lib/server/public-data";

/** Hned pod úvodem: jestli je dnes otevřeno, co se mění a poslední aktuality. */
export async function NewsStrip({ locale }: { locale: string }) {
  const [t, tCommon, hours, news] = await Promise.all([
    getTranslations("news"),
    getTranslations("common"),
    getHours(),
    getNews(),
  ]);
  if (!hours && news.length === 0) return null;

  const today = pragueNow().date;
  const changes = hours ? upcomingExceptions(hours, today).filter((e) => e.from > today && e.from <= addDays(today, 45)) : [];
  const latest = [...news].sort((a, b) => Number(b.pinned) - Number(a.pinned)).slice(0, 3);

  return (
    <section className="bg-paper">
      <div className={`mx-auto grid max-w-7xl gap-10 px-5 py-12 md:py-16 ${hours && latest.length ? "lg:grid-cols-[1fr_1.6fr] lg:gap-20" : ""}`}>
        {hours && (
          <div>
            <TodayHours hours={hours} serverDate={today} />
            {changes.length > 0 && (
              <div className="mt-5 border-l-8 border-ochre pl-4">
                <p className="font-semibold">{tCommon("changedHours")}</p>
                <ul className="mt-1 space-y-1">
                  {changes.slice(0, 4).map((e) => (
                    <li key={e.id}>
                      {e.from === e.to ? formatDay(e.from, locale) : `${formatDay(e.from, locale)} – ${formatDay(e.to, locale)}`}:{" "}
                      {e.closed ? tCommon("closed") : `${e.open}–${e.close}`}
                      {e.note && `, ${e.note}`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {latest.length > 0 && (
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">{t("title")}</h2>
            <ul className="mt-4">
              {latest.map((item) => (
                <li key={item.id} className="border-t border-wood-light py-4">
                  <Link href={`/aktuality#${item.id}`} className="group block">
                    <span className="block font-serif text-xl font-semibold group-hover:text-brick md:text-2xl">
                      {localize(item.title, locale)}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-wood-dark">{localize(item.body, locale)}</span>
                    <time dateTime={item.date} className="mt-1 block text-sm text-wood-dark">
                      {formatDay(item.date, locale)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/aktuality" className="text-link mt-2 inline-block">
              {t("all")}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
