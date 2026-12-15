import "server-only";
import path from "node:path";
import { Document, Font, Image, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { createTranslator } from "next-intl";
import type { Locale } from "@/i18n/config";
import { getSiteMessages } from "@/i18n/messages";
import { contact } from "@/lib/contact";
import { pragueNow } from "@/lib/dates";
import { getMenu } from "@/lib/server/public-data";

const file = (...parts: string[]) => path.join(process.cwd(), ...parts);

// Písma webu jsou rozdělená podle abeced; chybějící znak se vezme z dalšího v pořadí.
const subsets = ["latin", "latin-ext", "cyrillic"];
for (const [family, weights] of [
  ["podkova", [600]],
  ["commissioner", [400, 600]],
] as const) {
  for (const subset of subsets) {
    Font.register({
      family: `${family}-${subset}`,
      fonts: weights.map((fontWeight) => ({
        src: file("node_modules", "@fontsource", family, "files", `${family}-${subset}-${fontWeight}-normal.woff`),
        fontWeight,
      })),
    });
  }
}
Font.registerHyphenationCallback((word) => [word]);

const serif = subsets.map((subset) => `podkova-${subset}`);
const sans = subsets.map((subset) => `commissioner-${subset}`);
const ink = "#2e1c14";
const muted = "#4f3a2e";

const styles = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 58, paddingHorizontal: 52, fontFamily: sans, fontSize: 10.5, color: ink },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 },
  logo: { width: 190 },
  title: { fontFamily: serif, fontWeight: 600, fontSize: 24 },
  section: { marginBottom: 15 },
  sectionTitle: {
    fontFamily: serif,
    fontWeight: 600,
    fontSize: 17,
    paddingBottom: 4,
    borderBottomWidth: 2.5,
    borderBottomColor: "#ddd0b4",
  },
  dish: { flexDirection: "row", gap: 14, paddingVertical: 3.5, borderBottomWidth: 0.5, borderBottomColor: "#d9d5cc" },
  name: { fontSize: 10.5, fontWeight: 600, lineHeight: 1.3 },
  small: { fontSize: 9, fontWeight: 400, color: muted, lineHeight: 1.35 },
  price: { fontFamily: serif, fontWeight: 600, fontSize: 12.5, color: "#59612e" },
  footer: {
    position: "absolute",
    bottom: 26,
    left: 52,
    right: 52,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8.5,
    color: muted,
  },
});

/** Jídelní lístek k vytištění, vždy s cenami, které jsou právě v administraci. */
export async function menuPdf(locale: Locale) {
  const [sections, messages] = await Promise.all([getMenu(), getSiteMessages(locale)]);
  const t = createTranslator({ locale, messages: messages as Record<string, never> }) as unknown as (key: string) => string;
  const date = new Date(`${pragueNow().date}T12:00:00Z`).toLocaleDateString(locale);

  return renderToBuffer(
    <Document title={t("restaurant.title")} author={t("metadata.siteName")} language={locale}>
      <Page size="A4" style={styles.page}>
        <View style={styles.head}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- obrázek v PDF, ne na webu */}
          <Image src={file("public", "Fotky", "Grafika_Assets", "logo_cz.png")} style={styles.logo} />
          <Text style={styles.title}>{t("restaurant.menuPdfTitle")}</Text>
        </View>
        {sections.map((section) => {
          const [first, ...rest] = section.items.map((item) => (
            <View key={item.name.cs} style={styles.dish} wrap={false}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {item.name[locale] ?? item.name.cs}
                  <Text style={styles.small}>
                    {item.weight ? `  ${item.weight}` : ""}
                    {item.allergens?.length ? `  (${item.allergens.join(", ")})` : ""}
                  </Text>
                </Text>
                {item.de && item.de !== item.name[locale] ? <Text style={styles.small}>{item.de}</Text> : null}
              </View>
              <Text style={styles.price}>{`${item.price} Kč`}</Text>
            </View>
          ));
          return (
            <View key={section.title.cs} style={styles.section}>
              {/* Nadpis drží pohromadě s prvním jídlem. */}
              <View wrap={false}>
                <Text style={styles.sectionTitle}>{section.title[locale] ?? section.title.cs}</Text>
                {first}
              </View>
              {rest}
            </View>
          );
        })}
        <Text style={styles.small}>{t("restaurant.allergensNote")}</Text>
        <View style={styles.footer} fixed>
          <Text>{`${contact.street}, ${contact.city}   ${contact.phone}   ${contact.email}`}</Text>
          <Text render={({ pageNumber, totalPages }) => `${date}   ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
