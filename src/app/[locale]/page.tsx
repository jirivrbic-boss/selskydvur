import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { PageSection } from "@/components/ui/PageHero";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { HomeSectionDecoration } from "@/components/home/HomeSideDecorations";
import { RusticDivider } from "@/components/ui/DecorativeAsset";
import { decorativeAssets } from "@/lib/assets";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("siteName"),
    description: t("siteDescription"),
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  const serviceCards = [
    {
      href: "/restaurace" as const,
      image: decorativeAssets.modelRestaurace,
      title: t("restaurantTeaser"),
      desc: t("restaurantTeaserDesc"),
    },
    {
      href: "/rezervace" as const,
      image: decorativeAssets.modelSvatba,
      title: t("weddingTeaser"),
      desc: t("weddingTeaserDesc"),
    },
    {
      href: "/penzion" as const,
      image: decorativeAssets.modelPension,
      title: t("pensionTeaser"),
      desc: t("pensionTeaserDesc"),
    },
  ];

  return (
    <div className="relative">
      <div className="relative z-10">
        <HeroSlideshow>
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-bold text-cream md:text-6xl">{t("heroTitle")}</h1>
            <p className="mt-4 text-lg text-cream/90 md:text-xl">{t("heroSubtitle")}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/penzion" className="btn-primary">
                {t("ctaPension")}
              </Link>
              <Link
                href="/restaurace"
                className="btn-secondary border-cream text-cream hover:bg-cream hover:text-wood-deep"
              >
                {t("ctaRestaurant")}
              </Link>
              <Link
                href="/rezervace"
                className="btn-secondary border-cream/60 text-cream/90 hover:bg-cream hover:text-wood-deep"
              >
                {t("ctaReserve")}
              </Link>
            </div>
          </div>
        </HeroSlideshow>

        <HomeSectionDecoration index={0} />

        <PageSection>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h2 className="section-title">{t("aboutTitle")}</h2>
              <p className="text-lg leading-relaxed text-wood-dark/90">{t("aboutText")}</p>
              <p className="mt-4 text-wood-dark/80">{t("aboutText2")}</p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-4 border-wood-light/30 shadow-xl">
              <Image
                src="/Fotky/Interier_Restaurace/DSC_7502.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="50vw"
              />
            </div>
          </div>
        </PageSection>

        <HomeSectionDecoration index={1} />

        <PageSection>
          <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
            {serviceCards.map(({ href, image, title, desc }) => (
              <Link
                key={href}
                href={href}
                className="group paper-card overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-square bg-gradient-to-b from-paper to-paper-dark/40 p-3">
                  <Image
                    src={image}
                    alt={title}
                    fill
                    className="object-contain object-bottom p-1 transition duration-500 group-hover:scale-[1.02]"
                    sizes="(max-width: 640px) 100vw, 240px"
                  />
                </div>
                <div className="border-t border-wood-light/20 px-4 py-4 text-center">
                  <h3 className="font-serif text-lg text-wood-deep">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-wood-dark/70">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </PageSection>

        <HomeSectionDecoration index={2} />

        <PageSection>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">{t("natureTitle")}</h2>
            <p className="text-wood-dark/80">{t("natureDesc")}</p>
            <Link href="/vylety" className="btn-primary mt-6 inline-flex">
              {t("ctaTrips")}
            </Link>
          </div>

          <RusticDivider />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {["nove-9-scaled.jpg", "DSC_7554.jpg", "aDSC_0881-2.jpg", "aDSC_0936.jpg"].map((file, i) => (
              <div
                key={file}
                className="relative aspect-square overflow-hidden rounded-xl border border-wood-light/30"
              >
                <Image
                  src={`/Fotky/${i < 2 ? "Exterier_Dvur" : i === 2 ? "Akce" : "Penzion_Pokoje"}/${file}`}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="25vw"
                />
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/galerie" className="btn-secondary">
              {t("ctaGallery")}
            </Link>
          </div>
        </PageSection>

        <HomeSectionDecoration index={3} />

        <section className="border-t border-wood-light/30 bg-wood-deep py-16 text-cream">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <h2 className="font-serif text-3xl md:text-4xl">{t("ctaFinalTitle")}</h2>
            <p className="mx-auto mt-4 max-w-xl text-cream/80">{t("ctaFinalDesc")}</p>
            <Link href="/rezervace" className="btn-primary mt-8 bg-cream text-wood-deep hover:bg-paper">
              {t("ctaReserve")}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
