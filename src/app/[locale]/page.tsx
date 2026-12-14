import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Link, routing } from "@/i18n/routing";
import { Arcade } from "@/components/home/Arcade";
import { PageSection } from "@/components/ui/PageHero";
import { contact } from "@/lib/contact";
import { NewsStrip } from "@/components/news/NewsStrip";
import { getMenu } from "@/lib/server/public-data";
import { getFeaturedDishes } from "@/lib/menu-data";
import { googleReviews, reviewsSummary } from "@/lib/reviews-data";
import { languageVersions } from "@/lib/pages";
import { BusinessData } from "@/components/home/BusinessData";

type Props = { params: Promise<{ locale: string }> };

const quotedReviews = ["dita-kolouchova", "martin-noha", "muzeum-techniky"];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: { absolute: t("siteName") },
    description: t("siteDescription"),
    alternates: { canonical: `/${locale}`, languages: languageVersions("") },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  // Adresy jako /favicon.ico sem spadnou místo jazyka a patří na 404.
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const menu = await getMenu();
  const reviews = googleReviews.filter((r) => quotedReviews.includes(r.id));

  return (
    <>
      <BusinessData description={t("heroSubtitle")} />
      <section className="isolate overflow-hidden bg-ochre">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 pb-9 pt-9 md:pb-12 md:pt-12 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-12">
          <h1 className="text-[2.6rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl xl:text-[4.4rem]">
            {t("heroTitle")}
          </h1>
          <div>
            <p className="max-w-[42ch] text-lg leading-relaxed md:text-xl">{t("heroSubtitle")}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/rezervace" className="btn-primary border-wood-deep bg-wood-deep hover:border-brick hover:bg-brick">
                {t("ctaReserve")}
              </Link>
              <Link href="/rezervace?typ=pokoj" className="btn-secondary">
                {t("ctaRoom")}
              </Link>
            </div>
          </div>
        </div>
        <Arcade />
      </section>

      <NewsStrip locale={locale} />

      <PageSection className="md:py-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <h2 className="section-title">{t("aboutTitle")}</h2>
          <div className="space-y-5 text-lg text-wood-dark">
            <p>{t("aboutText")}</p>
            <p>{t("aboutText2")}</p>
          </div>
        </div>
      </PageSection>

      <div className="relative h-64 sm:h-80 md:h-[34rem]">
        <Image
          src="/Fotky/Exterier_Dvur/nove-7-scaled.jpg"
          alt=""
          fill
          className="object-cover object-[50%_62%]"
          sizes="100vw"
        />
      </div>

      <PageSection className="md:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="section-title">{t("menuTitle")}</h2>
            <p className="section-lead">{t("menuDesc")}</p>
            <ul className="mt-8">
              {getFeaturedDishes(menu).map((dish) => (
                <li key={dish.name.cs} className="flex items-baseline gap-3 py-2.5 font-serif text-lg sm:text-xl">
                  <span>{locale === "de" ? dish.de : (dish.name[locale] ?? dish.name.cs)}</span>
                  <span className="min-w-6 flex-1 border-b-2 border-dotted border-wood-light" aria-hidden />
                  <span className="whitespace-nowrap font-semibold text-brick">{dish.price} Kč</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/restaurace" className="btn-primary">
                {t("ctaMenu")}
              </Link>
              <Link href="/rezervace" className="btn-secondary">
                {t("ctaReserve")}
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[4/5]">
            <Image
              src="/Fotky/Interier_Restaurace/nove-23-scaled-2.jpg"
              alt=""
              fill
              className="rounded-md object-cover"
              sizes="(max-width: 1024px) 100vw, 600px"
            />
          </div>
        </div>
      </PageSection>

      <section className="bg-paper">
        <PageSection className="md:py-28">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="relative col-span-2 aspect-[16/10]">
                <Image
                  src="/Fotky/Penzion_Pokoje/aDSC_0919.jpg"
                  alt=""
                  fill
                  className="rounded-md object-cover"
                  sizes="(max-width: 1024px) 100vw, 720px"
                />
              </div>
              {["aDSC_0936.jpg", "aDSC_0908.jpg"].map((file) => (
                <div key={file} className="relative aspect-[3/2]">
                  <Image
                    src={`/Fotky/Penzion_Pokoje/${file}`}
                    alt=""
                    fill
                    className="rounded-md object-cover"
                    sizes="(max-width: 1024px) 50vw, 360px"
                  />
                </div>
              ))}
            </div>
            <div className="self-center">
              <h2 className="section-title">{t("roomsTitle")}</h2>
              <p className="section-lead">{t("roomsDesc")}</p>
              <p className="mt-8 font-serif text-4xl font-semibold text-brick">{t("roomsPrice")}</p>
              <p className="mt-1 max-w-[34ch] text-wood-dark">{t("roomsPriceNote")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/rezervace?typ=pokoj" className="btn-primary">
                  {t("ctaRoom")}
                </Link>
                <Link href="/penzion" className="btn-secondary">
                  {t("ctaRooms")}
                </Link>
              </div>
            </div>
          </div>
        </PageSection>
      </section>

      <PageSection className="md:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div>
            <h2 className="section-title">{t("weddingTitle")}</h2>
            <p className="section-lead">{t("weddingDesc")}</p>
            <p className="mt-4 max-w-[60ch] text-wood-dark">{t("weddingSeason")}</p>
            <Link href="/rezervace?typ=svatba" className="btn-primary mt-8">
              {t("ctaWedding")}
            </Link>
          </div>
          <div className="relative aspect-[3/2] max-lg:order-first">
            <Image
              src="/Fotky/Akce/aDSC_0844-2.jpg"
              alt=""
              fill
              className="rounded-md object-cover"
              sizes="(max-width: 1024px) 100vw, 720px"
            />
          </div>
        </div>
      </PageSection>

      <section className="grid bg-forest text-cream lg:grid-cols-2">
        <div className="relative min-h-72 lg:min-h-[34rem]">
          <Image
            src="/Fotky/Exterier_Dvur/nove-17-scaled.jpg"
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div className="self-center px-5 py-14 lg:max-w-[40rem] lg:px-16">
          <h2 className="section-title">{t("natureTitle")}</h2>
          <p className="section-lead text-cream/90">{t("natureDesc")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/vylety" className="btn-secondary btn-light">
              {t("ctaTrips")}
            </Link>
            <Link href="/galerie" className="btn-secondary btn-light">
              {t("ctaGallery")}
            </Link>
          </div>
        </div>
      </section>

      <PageSection className="md:py-28">
        <h2 className="section-title max-w-3xl">
          {t("reviewsTitle", { rating: reviewsSummary.average.toLocaleString(locale) })}
        </h2>
        <p className="section-lead">{t("reviewsCount", { count: reviewsSummary.total.toLocaleString(locale) })}</p>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
          {reviews.map((review) => (
            <figure key={review.id}>
              <blockquote lang="cs" className="font-serif text-xl leading-snug sm:text-2xl sm:leading-snug">
                „{review.text}“
              </blockquote>
              <figcaption className="mt-4 text-wood-dark">{review.author}</figcaption>
            </figure>
          ))}
        </div>
        <Link href="/recenze" className="text-link mt-10 inline-block">
          {t("ctaReviews")}
        </Link>
      </PageSection>

      <section className="bg-ochre">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <h2 className="section-title">{t("ctaFinalTitle")}</h2>
            <p className="mt-4 max-w-[45ch] text-xl">{t("ctaFinalDesc")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/rezervace" className="btn-primary border-wood-deep bg-wood-deep hover:border-brick hover:bg-brick">
                {t("ctaReserve")}
              </Link>
              <Link href="/rezervace?typ=pokoj" className="btn-secondary">
                {t("ctaRoom")}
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
              <a href={contact.phoneHref} className="hover:text-brick">
                {contact.phone}
              </a>
            </p>
            <p>
              <a href={contact.emailHref} className="hover:text-brick">
                {contact.email}
              </a>
            </p>
          </address>
        </div>
      </section>
    </>
  );
}
