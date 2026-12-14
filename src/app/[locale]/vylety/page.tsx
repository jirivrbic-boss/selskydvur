import { PageHero, PageSection } from "@/components/ui/PageHero";
import { TripsFilter } from "@/components/trips/TripsFilter";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMeta } from "@/lib/server/page-meta";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMeta(params, "trips", "/vylety");

export default async function TripsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("trips");

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Exterier_Dvur/nove-19-scaled.jpg"
      />
      <PageSection>
        <TripsFilter />
      </PageSection>
    </>
  );
}
