import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { TodayHours } from "@/components/news/TodayHours";
import { HoursTable } from "@/components/ui/OpeningHours";
import { formatDay, pragueNow } from "@/lib/dates";
import { localize } from "@/lib/localized";
import { getHours, getNews } from "@/lib/server/public-data";

/** Hned pod úvodem: otevírací doba (i se svátky) a poslední aktuality. */
export async function NewsStrip({ locale }: { locale: string }) {
  const [t, tCommon, hours, news] = await Promise.all([
    getTranslations("news"),
    getTranslations("common"),
    getHours(),
    getNews(),
  ]);

  const today = pragueNow().date;
  const latest = [...news].sort((a, b) => Number(b.pinned) - Number(a.pinned)).slice(0, 3);

  return (
    <section id="oteviraci-doba" className="scroll-mt-24 bg-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div className="rounded-md border border-ochre bg-paper p-6 md:p-8">
          <h2 className="text-3xl font-semibold md:text-4xl">{tCommon("openingHours")}</h2>
          <div className="mt-3 text-olive">
            <TodayHours hours={hours} serverDate={today} />
          </div>
          <div className="mt-6">
            <HoursTable hours={hours} locale={locale} />
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-semibold md:text-4xl">{t("title")}</h2>
          {latest.length > 0 ? (
            <ul className="mt-4">
              {latest.map((item) => (
                <li key={item.id} className="border-t border-ochre py-5">
                  <Link href={`/aktuality#${item.id}`} className="group block">
                    <time dateTime={item.date} className="block text-sm font-semibold uppercase tracking-wider text-olive">
                      {formatDay(item.date, locale)}
                    </time>
                    <span className="mt-1 block font-serif text-xl font-semibold group-hover:text-olive md:text-2xl">
                      {localize(item.title, locale)}
                    </span>
                    <span className="mt-1 line-clamp-3 block whitespace-pre-line text-wood-dark">{localize(item.body, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 border-t border-ochre pt-5 text-lg text-wood-dark">{t("empty")}</p>
          )}
          <Link href="/aktuality" className="text-link mt-3 inline-block">
            {t("all")}
          </Link>
        </div>
      </div>
    </section>
  );
}
