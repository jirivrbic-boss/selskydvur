import { NewsList } from "@/components/news/NewsList";
import { PageHero, PageSection } from "@/components/ui/PageHero";
import { getNews } from "@/lib/server/public-data";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMeta } from "@/lib/server/page-meta";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMeta(params, "news", "/aktuality");

export default async function NewsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, news] = await Promise.all([getTranslations("news"), getNews()]);

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} image="/Fotky/Exterier_Dvur/nove-17-scaled.jpg" />
      <PageSection>
        <NewsList news={news} />
      </PageSection>
    </>
  );
}
