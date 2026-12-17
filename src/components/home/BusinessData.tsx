import { contact } from "@/lib/contact";
import { GOOGLE_MAPS_URL } from "@/lib/maps";
import { getHours } from "@/lib/server/public-data";
import { siteUrl } from "@/lib/server/site-url";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Údaje o podniku ve tvaru, kterému rozumí Google: adresa, telefon a provozní doba. */
export async function BusinessData({ description }: { description: string }) {
  const hours = await getHours();
  const [postalCode, town] = [contact.city.slice(0, 6), contact.city.slice(7)];
  const data = {
    "@context": "https://schema.org",
    "@type": ["Restaurant", "LodgingBusiness"],
    name: "Selský dvůr Nový Drahov",
    description,
    url: siteUrl(),
    image: `${siteUrl()}/Fotky/Exterier_Dvur/DSC_7546.jpg`,
    telephone: contact.phone,
    email: contact.email,
    address: { "@type": "PostalAddress", streetAddress: contact.street, addressLocality: town, postalCode, addressCountry: "CZ" },
    hasMap: GOOGLE_MAPS_URL,
    geo: { "@type": "GeoCoordinates", latitude: 50.1390043, longitude: 12.3926683 },
    servesCuisine: ["Czech", "Česká kuchyně"],
    acceptsReservations: true,
    menu: `${siteUrl()}/cs/restaurace`,
    priceRange: "$$",
    areaServed: ["Skalná", "Cheb", "Františkovy Lázně", "Karlovarský kraj"],
    availableLanguage: ["cs", "de", "en"],
    potentialAction: { "@type": "ReserveAction", target: `${siteUrl()}/cs/rezervace` },
    ...(hours && {
      openingHoursSpecification: hours.week.flatMap((day, i) =>
        day.closed ? [] : [{ "@type": "OpeningHoursSpecification", dayOfWeek: days[i], opens: day.open, closes: day.close }]
      ),
    }),
  };
  // Znak „<“ se zapisuje kódem, aby text z administrace nemohl značku ukončit.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
