import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { UnsubscribeForm } from "@/components/newsletter/UnsubscribeForm";
import { PageHero, PageSection } from "@/components/ui/PageHero";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "newsletter" });
  return { title: t("leaveTitle"), description: t("leaveSubtitle"), robots: { index: false } };
}

export default async function UnsubscribePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("newsletter");
  return (
    <>
      <PageHero title={t("leaveTitle")} subtitle={t("leaveSubtitle")} image="/Fotky/Exterier_Dvur/nove-17-scaled.jpg" />
      <PageSection>
        <div className="max-w-xl">
          <UnsubscribeForm />
        </div>
      </PageSection>
    </>
  );
}
