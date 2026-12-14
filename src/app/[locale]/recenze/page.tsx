import { PageHero, PageSection } from "@/components/ui/PageHero";
import { ReviewsList } from "@/components/reviews/ReviewsList";
import { ReviewsSummary } from "@/components/reviews/ReviewsSummary";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "reviews" });
  return { title: t("title") };
}

export default async function ReviewsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("reviews");

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Exterier_Dvur/nove-3-scaled.jpg"
      />
      <PageSection>
        <ReviewsSummary />
        <ReviewsList />
      </PageSection>
    </>
  );
}
