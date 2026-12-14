import { AskForm } from "@/components/faq/AskForm";
import { FaqBrowser } from "@/components/faq/FaqBrowser";
import { PageHero, PageSection } from "@/components/ui/PageHero";
import { getFaq } from "@/lib/server/public-data";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faq" });
  return { title: t("title") };
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, faq] = await Promise.all([getTranslations("faq"), getFaq()]);

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} image="/Fotky/Exterier_Dvur/DSC_7567.jpg" />
      <PageSection>
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <FaqBrowser faq={faq.sort((a, b) => b.date.localeCompare(a.date))} />
          <AskForm />
        </div>
      </PageSection>
    </>
  );
}
