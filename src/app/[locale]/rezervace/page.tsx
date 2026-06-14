import { PageHero, PageSection } from "@/components/ui/PageHero";
import { ReservationTabs } from "@/components/forms/ReservationTabs";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "reservation" });
  return { title: t("title") };
}

export default async function ReservationPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("reservation");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <PageSection>
        <ReservationTabs />
      </PageSection>
    </>
  );
}
