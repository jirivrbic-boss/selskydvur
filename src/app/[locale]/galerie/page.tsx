import { PageHero, PageSection } from "@/components/ui/PageHero";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMeta } from "@/lib/server/page-meta";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMeta(params, "gallery", "/galerie");

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gallery");

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Exterier_Dvur/nove-12-scaled.jpg"
      />
      <PageSection>
        <GalleryGrid />
      </PageSection>
    </>
  );
}
