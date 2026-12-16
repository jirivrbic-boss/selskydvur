import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { Link, routing } from "@/i18n/routing";
import { contact } from "@/lib/contact";
import { formatDay, pragueNow } from "@/lib/dates";
import { localize } from "@/lib/localized";
import { getHours, getMenu, getNews } from "@/lib/server/public-data";
import { googleReviews, reviewsSummary } from "@/lib/reviews-data";
import { languageVersions } from "@/lib/pages";
import { BusinessData } from "@/components/home/BusinessData";
import { FarmPanorama } from "@/components/home/FarmPanorama";
import { DaysStrip } from "@/components/home/DaysStrip";
import { MenuTabs } from "@/components/home/MenuTabs";
import { ReviewQuotes } from "@/components/home/ReviewQuotes";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: { absolute: t("siteName") },
    description: t("siteDescription"),
    alternates: { canonical: `/${locale}`, languages: languageVersions("") },
  };
}

/** Začátek textu do dvou tří řádků, celý text je na stránce Aktuality. */
function excerpt(text: string, max = 160) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(" ", max)).replace(/[,.;:–-]+$/, "")}…`;
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  // Adresy jako /favicon.ico sem spadnou místo jazyka a patří na 404.
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, tNews, tRestaurant, menu, hours, news] = await Promise.all([
    getTranslations("home"),
    getTranslations("news"),
    getTranslations("restaurant"),
    getMenu(),
    getHours(),
    getNews(),
  ]);
  const reviews = googleReviews.filter((r) => r.rating === 5 && r.text.length < 230);
  const latest = [...news].sort((a, b) => Number(b.pinned) - Number(a.pinned)).slice(0, 3);

  return (
    <>
      <BusinessData description={t("heroSubtitle")} />

      <FarmPanorama
        intro={
          <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-4 pt-12 md:pt-16 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-16">
            <h1 className="text-[3.3rem] font-semibold leading-[0.92] tracking-[-0.025em] text-wood-deep sm:text-8xl xl:text-[8.4rem]">
              Selský dvůr
              <br />
              Nový Drahov
            </h1>
            <div className="max-w-md lg:justify-self-end lg:pb-3">
              <p className="font-serif text-xl italic leading-relaxed text-wood-dark">{t("heroSubtitle")}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/rezervace" className="btn-primary">
                  {t("ctaReserve")}
                </Link>
                <Link href="/rezervace?typ=pokoj" className="btn-secondary">
                  {t("ctaRoom")}
                </Link>
              </div>
              <p className="mt-6 text-wood-dark">{t("farm.hint")}</p>
            </div>
          </div>
        }
      />

      <section id="oteviraci-doba" className="scroll-mt-24 border-t border-ochre bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <DaysStrip hours={hours} serverDate={pragueNow().date} />

          <div className="mt-16 grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-14">
            <div>
              <h2 className="text-3xl font-semibold md:text-4xl">{tNews("title")}</h2>
              <Link href="/aktuality" className="text-link mt-3 inline-block">
                {tNews("all")}
              </Link>
            </div>
            {latest.length > 0 ? (
              <ul className="grid gap-8 md:grid-cols-3">
                {latest.map((item) => (
                  <li key={item.id}>
                    <Link href={`/aktuality#${item.id}`} className="group block border-t-2 border-wood-deep pt-4">
                      <time dateTime={item.date} className="text-sm text-wood-dark">
                        {formatDay(item.date, locale)}
                      </time>
                      <span className="mt-1 block font-serif text-2xl font-semibold leading-tight group-hover:text-olive">
                        {localize(item.title, locale)}
                      </span>
                      <span className="mt-2 line-clamp-3 text-wood-dark">{excerpt(localize(item.body, locale))}</span>
                      <span className="mt-2 inline-block font-semibold text-olive underline-offset-4 group-hover:underline">{tNews("readMore")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t-2 border-wood-deep pt-4 text-lg text-wood-dark">{tNews("empty")}</p>
            )}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <div className="grid gap-4 lg:grid-cols-[16rem_1fr] lg:gap-14">
            <span aria-hidden className="hidden lg:block" />
            <div>
              <h2 className="section-title">{t("menuTitle")}</h2>
              <p className="section-lead">{t("menuDesc")}</p>
            </div>
          </div>
          <div className="mt-10">
            <MenuTabs sections={menu} label={t("menuTitle")} />
          </div>
          <div className="mt-10 flex flex-wrap gap-3 lg:pl-[17.5rem]">
            <Link href="/restaurace" className="btn-primary">
              {t("ctaMenu")}
            </Link>
            <a href={`/api/menu?lang=${locale}`} download className="btn-secondary">
              {tRestaurant("menuDownload")}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:py-24 lg:grid-cols-[16rem_1fr] lg:gap-14">
          <div>
            <p className="font-serif text-7xl font-semibold leading-none text-olive">
              {reviewsSummary.average.toLocaleString(locale)}
            </p>
            <p className="mt-3 text-lg text-wood-dark">
              {t("reviewsTitle", { rating: reviewsSummary.average.toLocaleString(locale) })}.{" "}
              {t("reviewsCount", { count: reviewsSummary.total.toLocaleString(locale) })}.
            </p>
            <Link href="/recenze" className="text-link mt-4 inline-block">
              {t("ctaReviews")}
            </Link>
          </div>
          <ReviewQuotes reviews={reviews} />
        </div>
      </section>

      <section className="bg-paper-dark">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-2 md:items-end md:py-24">
          <div>
            <h2 className="section-title">{t("ctaFinalTitle")}</h2>
            <p className="mt-4 max-w-[45ch] text-xl">{t("ctaFinalDesc")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/rezervace" className="btn-primary">
                {t("ctaReserve")}
              </Link>
              <Link href="/kontakt" className="btn-secondary">
                {t("ctaRoute")}
              </Link>
            </div>
          </div>
          <address className="space-y-1 font-serif text-2xl font-semibold not-italic leading-snug md:justify-self-end md:text-3xl">
            <p>
              {contact.street}
              <br />
              {contact.city}
            </p>
            <p className="pt-4">
              <a href={contact.phoneHref} className="hover:text-olive">
                {contact.phone}
              </a>
            </p>
            <p>
              <a href={contact.emailHref} className="hover:text-olive">
                {contact.email}
              </a>
            </p>
          </address>
        </div>
      </section>
    </>
  );
}
