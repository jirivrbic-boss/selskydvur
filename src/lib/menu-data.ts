export interface MenuItem {
  name: Record<string, string>;
  /** Německý překlad (jako na tištěném menu) */
  de?: string;
  weight?: string;
  allergens?: number[];
  price: number;
}

export interface MenuSection {
  title: Record<string, string>;
  subtitle?: string;
  items: MenuItem[];
  /** Druhá (a další) stránka stejné sekce */
  continued?: boolean;
}

const csDe = (cs: string, de: string) => ({
  name: { cs, en: cs, de: cs, uk: cs },
  de,
});

export const menuSections: MenuSection[] = [
  {
    title: { cs: "Předkrmy", en: "Appetizers", de: "Vorspeisen", uk: "Закуски" },
    subtitle: "Předkrmy – Vorspeisen",
    items: [
      { ...csDe("Tlačenka, cibule, ocet, chléb", "Presswurst, Zwiebel, Essig, Brot"), weight: "100g", allergens: [1, 3, 7], price: 75 },
      { ...csDe("Klobása, křen, hořčice, chléb", "Bratwurst, Meerrettich, Senf, Brot"), weight: "100g", allergens: [1, 3, 7], price: 89 },
      { ...csDe("Uzený bůček, křen, hořčice, chléb", "Schweinebauch, Meerrettich, Senf, Gurke, Brot"), weight: "100g", allergens: [1, 3, 7, 10], price: 85 },
    ],
  },
  {
    title: { cs: "Polévka", en: "Soup", de: "Suppe", uk: "Суп" },
    subtitle: "Polévka – Suppe",
    items: [
      { ...csDe("Dle denní nabídky", "Nach Tagesangebot"), allergens: [1], price: 55 },
    ],
  },
  {
    title: { cs: "Hlavní jídla", en: "Main courses", de: "Hauptgerichte", uk: "Основні страви" },
    items: [
      { ...csDe("Kachna pečená, červené, bílé zelí, knedlík", "Entenbraten, Rot und Weisskraut, Knödel"), weight: "1/4", allergens: [1, 3, 7], price: 265 },
      { ...csDe("Talíř „Selský dvůr“, červené a bílé zelí, knedlík (kachna, vepřová krkovička, uzené)", "„Bauernhof“ – Teller, (Entenbraten, Schweinekamm, Rauchfleisch) Weiss, Rot Kraut, Knödel"), weight: "350g", allergens: [1, 3, 7], price: 295 },
      { ...csDe("Hovězí guláš, knedlík", "Rindergulasch, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 178 },
      { ...csDe("Svíčková na smetaně, knedlík", "Lendenbraten nach Altböhmischer Art mit Sahnesauce, Knödel"), weight: "200g", allergens: [1, 3, 7, 9], price: 185 },
      { ...csDe("Pečená vepřová krkovička, červené, bílé zelí, knedlík", "Gebratene Schweinekamm, Rot und Weiss Kraut, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 170 },
      { ...csDe("Uzené maso, červené, bílé zelí, knedlík", "Rauchfleisch, Rot und Weisskraut, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 168 },
      { ...csDe("Uzené s křenovou omáčkou, knedlík", "Rauchfleisch mit Meerrettichsosse, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 175 },
    ],
  },
  {
    title: { cs: "Dančí speciality", en: "Fallow deer specialties", de: "Dammhirschspezialitäten", uk: "Спеціалітети з лани" },
    subtitle: "Dančí speciality – Dammhirschspezialitäten",
    items: [
      { ...csDe("Zvěřinový guláš, knedlík", "Hirschgulasch, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 210 },
      { ...csDe("Dančí steak na žampionech, brambor", "Dammhirschsteak auf Champignons, Kartoffeln"), weight: "200g", allergens: [1], price: 299 },
      { ...csDe("Dančí medailonky na víně se špekem, brambor", "Dammhirschmedaillons auf Wein mit Speck, Kartoffeln"), weight: "200g", allergens: [1], price: 290 },
      { ...csDe("Dančí medailonky na švestkách, brambor", "Dammhirschmedaillons auf Pflaumen, Kartoffeln"), weight: "200g", allergens: [1], price: 295 },
    ],
  },
  {
    title: { cs: "Speciality", en: "Specialties", de: "Spezialitäten", uk: "Спеціалітети" },
    items: [
      { ...csDe("Smažený vepřový řízek, brambor", "Panierte Schweineschnitzel, Kartoffeln"), weight: "200g", allergens: [1, 3], price: 195 },
      { ...csDe("Vepřové medailonky z panenky, fazolkové lusky, brambor", "Schweinemedaillons, grüne Bohnen mit Speck, Kartoffeln"), weight: "200g", price: 245 },
      { ...csDe("Restovaná játra, brambor", "Geröstete Leber, Kartoffeln"), weight: "200g", allergens: [1], price: 169 },
      { ...csDe("Filet ze pstruha lososovitého, bylinkové máslo, brambor", "Lachs Forelle mit Kräuterbutter, Kartoffeln"), weight: "200g", allergens: [4], price: 235 },
      { ...csDe("Filet z candáta, grilovaná zelenina, brambor", "Zander Filet mit Grill Gemüse, Kartoffeln"), weight: "200g", allergens: [4], price: 345 },
      { ...csDe("Smažený kuřecí řízek, brambor", "Paniertes Hähnchenschnitzel, Kartoffeln"), weight: "200g", allergens: [1, 3], price: 190 },
      { ...csDe("Plněná kuřecí kapsa šunkou, sýrem „CORDON BLEU“, brambor", "Gefüllte Hähnchenbrust mit Schinken und Käse „CORDON BLEU“, Kartoffeln"), weight: "200g", allergens: [1, 3], price: 205 },
      { ...csDe("Smažený sýr, tatarská omáčka, brambor", "Panierter Käse, Tatarsauce, Kartoffeln"), weight: "200g", allergens: [1, 3, 7], price: 175 },
      { ...csDe("Smažený sýr se šunkou, tatarská omáčka, brambor", "Panierter Käse mit Schinken, Tatarsauce, Kartoffeln"), weight: "200g", allergens: [1, 3, 7], price: 185 },
    ],
  },
  {
    title: { cs: "Zeleninové saláty", en: "Vegetable salads", de: "Gemüsesalate", uk: "Овочеві салати" },
    subtitle: "Zeleninové saláty – Gemüsesalate",
    items: [
      { ...csDe("Zeleninový salát s kuřecím masem, toast", "Gemüsesalat mit Hähnchenfleisch, Toast"), weight: "350g", allergens: [1, 7, 10], price: 145 },
      { ...csDe("Zeleninový salát s grilovaným hermelínem, toast", "Gemüsesalat mit gegrilltem Camembert, Toast"), weight: "350g", allergens: [1, 7, 10], price: 135 },
      { ...csDe("Šopský salát", "Gemüsesalat mit Schafskäse"), weight: "250g", allergens: [7], price: 90 },
    ],
  },
  {
    title: { cs: "Přílohy", en: "Side dishes", de: "Beilagen", uk: "Гarnіри" },
    subtitle: "Přílohy – Beilagen",
    items: [
      { ...csDe("Vařené brambory", "Gekochte Kartoffeln"), price: 45 },
      { ...csDe("Opékané brambory", "Brat Kartoffeln"), price: 45 },
      { ...csDe("Kynutý knedlík", "Hefeteig Knödel"), allergens: [1, 3, 7], price: 45 },
      { ...csDe("Hranolky", "Pommes Frites"), price: 45 },
      { ...csDe("Krokety", "Kroketten"), price: 45 },
      { ...csDe("Rýže", "Reis"), price: 40 },
      { ...csDe("Grilovaná zelenina", "Gegrilltes Gemüse"), price: 69 },
      { ...csDe("Pečivo", "Gebäck"), allergens: [1], price: 25 },
      { ...csDe("Tatarka, kečup", "Tatarsauce, Ketchup"), price: 30 },
      { ...csDe("Brusinky", "Preiselbeeren"), price: 35 },
      { ...csDe("Žampionová omáčka", "Champignonssosse"), allergens: [1], price: 40 },
      { ...csDe("Vepřová šťáva", "Schweinesauce"), allergens: [1], price: 30 },
      { ...csDe("Vařené zelí / porce", "Gekochtes Kraut / Portion"), allergens: [1], price: 30 },
      { ...csDe("Menu box", "Menu box"), price: 15 },
    ],
  },
  {
    title: { cs: "Dětská jídla", en: "Children's meals", de: "Kinderspeisen", uk: "Дитяче меню" },
    subtitle: "Dětská jídla – Kinderspeisen",
    items: [
      { ...csDe("Kuřecí řízek, brambor", "Paniertes Hähnchenschnitzel, Kartoffeln"), weight: "100g", allergens: [1, 3], price: 114 },
      { ...csDe("Přírodní kuřecí řízek, brambor", "Hähnchenschnitzel Natur, Kartoffeln"), weight: "100g", price: 107 },
      { ...csDe("Vepřový řízek, brambor", "Paniertes Schweineschnitzel, Kartoffeln"), weight: "100g", allergens: [1, 3], price: 115 },
      { ...csDe("Smažený sýr, brambor, tatarka", "Panierter Käse, Tatarsauce, Kartoffeln"), weight: "100g", allergens: [1, 3, 7], price: 105 },
      { ...csDe("Knedlík s omáčkou", "Knödel mit Sauce"), weight: "3 ks", allergens: [1, 3, 7, 9], price: 75 },
    ],
  },
  {
    title: { cs: "Moučníky", en: "Desserts", de: "Nachtisch", uk: "Десерти" },
    subtitle: "Moučníky – Nachtisch",
    items: [
      { ...csDe("Domácí jablečný závin", "Hausgemachte Apfelstrudel"), allergens: [1, 3, 8, 7], price: 60 },
      { ...csDe("Domácí jablečný závin se šlehačkou", "Hausgemachte Apfelstrudel mit Sahne"), allergens: [1, 3, 7, 8], price: 75 },
      { ...csDe("Palačinka s ovocem a šlehačkou", "Eierkuchen mit Obst, Sahne"), allergens: [1, 3, 7], price: 89 },
      { ...csDe("Palačinka s ovocem a zmrzlinou, šlehačka", "Eierkuchen mit Obst und Eis, Sahne"), allergens: [1, 3, 7], price: 95 },
      { ...csDe("Zmrzlinový pohár (míchaná zmrzlina, ovoce, šlehačka)", "Eisbecher (gemischtes Eis, Obst, Sahne)"), allergens: [3, 7], price: 85 },
      { ...csDe("Zmrzlina (3 kopečky)", "Eiskugel (3 Stück)"), allergens: [3, 7], price: 55 },
    ],
  },
];

/** Po kolika položkách rozseknout dlouhé sekce (index první stránky). */
const SECTION_SPLITS: Record<string, number> = {
  "Hlavní jídla": 4,
  Speciality: 5,
  Přílohy: 7,
};

/** Sekce rozložené na stránky knihy (1 kategorie může mít 2 stránky). */
export function getMenuPages(): MenuSection[] {
  const pages: MenuSection[] = [];

  for (const section of menuSections) {
    const splitAt = SECTION_SPLITS[section.title.cs];
    if (splitAt != null && section.items.length > splitAt) {
      pages.push({ ...section, items: section.items.slice(0, splitAt) });
      pages.push({
        ...section,
        items: section.items.slice(splitAt),
        continued: true,
      });
    } else {
      pages.push(section);
    }
  }

  return pages;
}
