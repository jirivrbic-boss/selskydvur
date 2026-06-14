import { PageHero, PageSection } from "@/components/ui/PageHero";
import { EventsCalendar } from "@/components/events/EventsCalendar";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "events" });
  return { title: t("title") };
}

export default async function EventsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("events");

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Akce/aDSC_0881-2.jpg"
      />
      <PageSection>
        <EventsCalendar />
      </PageSection>
    </>
  );
}
