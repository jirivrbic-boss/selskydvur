import { PageHero, PageSection } from "@/components/ui/PageHero";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { localize } from "@/lib/localized";
import { getPension } from "@/lib/server/public-data";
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
  const [t, tNav] = await Promise.all([getTranslations("pension"), getTranslations("nav")]);
  const roomImages = galleryCategories.rooms.images.slice(0, 6);
  const { prices } = await getPension();

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Penzion_Pokoje/aDSC_0919.jpg"
      />
      <PageSection>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <h2 className="text-3xl font-semibold">{t("capacity")}</h2>
            <p className="mt-3 text-lg text-wood-dark">{t("capacityText")}</p>
            <p className="mt-3 text-lg font-semibold">{t("checkInOut")}</p>

            <h2 className="mt-10 text-3xl font-semibold">{t("amenities")}</h2>
            <p className="mt-3 text-lg text-wood-dark">{t("amenitiesList")}</p>

            <h3 className="mt-8 text-2xl font-semibold">{t("bikes")}</h3>
            <p className="mt-2 text-lg text-wood-dark">{t("bikesText")}</p>
            <h3 className="mt-6 text-2xl font-semibold">{t("commonRoom")}</h3>
            <p className="mt-2 text-lg text-wood-dark">{t("commonRoomText")}</p>
          </div>

          <div>
            <h2 className="text-3xl font-semibold">{t("pricing")}</h2>
            <p className="mt-2 text-wood-dark">{t("pricingNote")}</p>
            <table className="mt-5 w-full">
              <tbody>
                {prices.map((row) => (
                  <tr key={row.id} className="border-b border-wood-light/60">
                    <th scope="row" className="py-3 pr-4 text-left font-normal">
                      {localize(row.label, locale)}
                    </th>
                    <td className="whitespace-nowrap py-3 text-right font-serif text-xl font-semibold text-brick">
                      {localize(row.price, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/rezervace?typ=pokoj" className="btn-primary">
                {t("bookNow")}
              </Link>
              <Link href="/udalosti" className="btn-secondary">
                {tNav("events")}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {roomImages.map((filename) => (
            <div key={filename} className="relative aspect-[3/2]">
              <Image
                src={getImagePath(galleryCategories.rooms.folder, filename)}
                alt=""
                fill
                className="rounded-md object-cover"
                sizes="(max-width: 768px) 50vw, 420px"
              />
            </div>
          ))}
        </div>
      </PageSection>
    </>
  );
}
