import { PageHero, PageSection } from "@/components/ui/PageHero";
import { EventsCalendarLoader } from "@/components/events/EventsCalendarLoader";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMeta } from "@/lib/server/page-meta";
import { EventsData } from "@/components/events/EventsData";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMeta(params, "events", "/udalosti");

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
      <EventsData locale={locale} />
      <PageSection>
        <EventsCalendarLoader />
      </PageSection>
    </>
  );
}
