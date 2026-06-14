import { PageHero, PageSection } from "@/components/ui/PageHero";
import { MenuBookLoader } from "@/components/restaurant/MenuBookLoader";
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
  const t = await getTranslations("restaurant");

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Interier_Restaurace/DSC_7502.jpg"
      />
      <PageSection>
        <MenuBookLoader />
      </PageSection>
    </>
  );
}
