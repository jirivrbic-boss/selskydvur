import { contact } from "@/lib/contact";
import { pragueNow } from "@/lib/dates";
import { getCalendar } from "@/lib/server/public-data";
import { siteUrl } from "@/lib/server/site-url";

/** Veřejné akce z kalendáře ve tvaru, který Google ukáže ve výsledcích hledání. */
export async function EventsData({ locale }: { locale: string }) {
  const { events } = await getCalendar();
  const today = pragueNow().date;
  const [postalCode, town] = [contact.city.slice(0, 6), contact.city.slice(7)];
  const list = events
    .filter((e) => e.kind === "public" && e.date >= today && e.title)
    .map((e) => ({
      "@context": "https://schema.org",
      "@type": "Event",
      name: e.title,
      description: e.description || e.title,
      startDate: e.date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: `${siteUrl()}/${locale}/udalosti`,
      image: `${siteUrl()}/Fotky/Akce/aDSC_0881-2.jpg`,
      location: {
        "@type": "Place",
        name: "Selský dvůr Nový Drahov",
        address: { "@type": "PostalAddress", streetAddress: contact.street, addressLocality: town, postalCode, addressCountry: "CZ" },
      },
      organizer: { "@type": "Organization", name: "Selský dvůr Nový Drahov", url: siteUrl() },
    }));
  if (!list.length) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(list).replace(/</g, "\\u003c") }} />;
}
