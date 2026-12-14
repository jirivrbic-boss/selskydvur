import { OfferReply } from "@/components/forms/OfferReply";
import { PageHero, PageSection } from "@/components/ui/PageHero";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "offer" });
  // Adresa obsahuje soukromý klíč k rezervaci: nesmí do vyhledávačů ani do cizích statistik.
  return { title: t("title"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function OfferPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("offer");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} image="/Fotky/Penzion_Pokoje/aDSC_0919.jpg" />
      <PageSection>
        <OfferReply />
      </PageSection>
    </>
  );
}
