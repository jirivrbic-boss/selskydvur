import { PageHero, PageSection } from "@/components/ui/PageHero";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { galleryCategories, getImagePath } from "@/lib/gallery";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pension" });
  return { title: t("title") };
}

export default async function PensionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pension");
  const roomImages = galleryCategories.rooms.images.slice(0, 6);

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Penzion_Pokoje/aDSC_0919.jpg"
      />
      <PageSection>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 font-serif text-2xl text-wood-deep">{t("capacity")}</h2>
            <p className="text-wood-dark/90">{t("capacityText")}</p>
            <p className="mt-4 text-sm text-wood-dark/70">{t("checkInOut")}</p>

            <h2 className="mb-4 mt-8 font-serif text-2xl text-wood-deep">{t("amenities")}</h2>
            <p className="text-wood-dark/90">{t("amenitiesList")}</p>
          </div>

          <div className="paper-card">
            <h2 className="mb-4 font-serif text-2xl text-wood-deep">{t("pricing")}</h2>
            <p className="mb-4 text-sm text-wood-dark/70">{t("pricingNote")}</p>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between border-b border-wood-light/30 pb-2">
                <span>{t("priceFirstNight")}</span>
                <span className="font-serif text-brick">900 Kč</span>
              </li>
              <li className="flex justify-between border-b border-wood-light/30 pb-2">
                <span>{t("priceThreeNights")}</span>
                <span className="font-serif text-brick">850 Kč</span>
              </li>
              <li className="flex justify-between border-b border-wood-light/30 pb-2">
                <span>{t("priceChildSmall")}</span>
                <span className="font-serif text-brick">{t("free")}</span>
              </li>
              <li className="flex justify-between border-b border-wood-light/30 pb-2">
                <span>{t("priceChild")}</span>
                <span className="font-serif text-brick">550 Kč</span>
              </li>
              <li className="flex justify-between border-b border-wood-light/30 pb-2">
                <span>{t("halfBoardAdult")}</span>
                <span className="font-serif text-brick">+200 Kč</span>
              </li>
              <li className="flex justify-between pb-2">
                <span>{t("halfBoardChild")}</span>
                <span className="font-serif text-brick">+125 Kč</span>
              </li>
            </ul>
            <Link href="/rezervace" className="btn-primary mt-6 inline-flex w-full justify-center">
              {t("bookNow")}
            </Link>
          </div>
        </div>

        <div className="wood-divider" />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {roomImages.map((filename) => (
            <div key={filename} className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src={getImagePath(galleryCategories.rooms.folder, filename)}
                alt=""
                fill
                className="object-cover"
                sizes="33vw"
              />
            </div>
          ))}
        </div>
      </PageSection>
    </>
  );
}
