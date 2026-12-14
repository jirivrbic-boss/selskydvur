import { PageHero, PageSection } from "@/components/ui/PageHero";
import { MenuBookLoader } from "@/components/restaurant/MenuBookLoader";
import { MenuList } from "@/components/restaurant/MenuList";
import { OpeningHours } from "@/components/ui/OpeningHours";
import { getMenu } from "@/lib/server/public-data";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "restaurant" });
  return { title: t("title") };
}

export default async function RestaurantPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, sections] = await Promise.all([getTranslations("restaurant"), getMenu()]);

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Interier_Restaurace/DSC_7502.jpg"
      />
      <PageSection>
        <OpeningHours locale={locale} className="mx-auto mb-14 max-w-2xl lg:max-w-[760px]" />
        <MenuList sections={sections} />
        <MenuBookLoader sections={sections} />
        <p className="mt-4 text-center">
          <a href={`/api/menu?lang=${locale}`} download className="text-link">
            {t("menuDownload")}
          </a>
        </p>
      </PageSection>
    </>
  );
}
