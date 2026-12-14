import { PageHero, PageSection } from "@/components/ui/PageHero";
import { ReviewsList } from "@/components/reviews/ReviewsList";
import { ReviewsSummary } from "@/components/reviews/ReviewsSummary";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMeta } from "@/lib/server/page-meta";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMeta(params, "reviews", "/recenze");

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
