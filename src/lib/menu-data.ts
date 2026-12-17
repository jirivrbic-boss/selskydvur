export interface MenuItem {
  name: Record<string, string>;
  /** Německý překlad (jako na tištěném menu) */
  de?: string;
  weight?: string;
  allergens?: number[];
  price: number;
  /** Dočasně mimo nabídku. */
  hidden?: boolean;
}

export interface MenuSection {
  title: Record<string, string>;
  subtitle?: string;
  items: MenuItem[];
}

const csDe = (cs: string, de: string) => ({
  name: { cs, en: cs, de: cs },
  de,
});

export const menuSections: MenuSection[] = [
  {
    title: { cs: "Předkrmy", en: "Appetizers", de: "Vorspeisen" },
    subtitle: "Předkrmy – Vorspeisen",
    items: [
      { ...csDe("Tlačenka, cibule, ocet, chléb", "Presswurst, Zwiebel, Essig, Brot"), weight: "100g", allergens: [1, 3, 7], price: 85 },
      { ...csDe("Klobása, křen, hořčice, chléb", "Bratwurst, Meerrettich, Senf, Brot"), weight: "100g", allergens: [1, 3, 7], price: 105 },
      { ...csDe("Uzený bůček, křen, hořčice, chléb", "Schweinebauch, Meerrettich, Senf, Brot"), weight: "100g", allergens: [1, 3, 7, 10], price: 98 },
    ],
  },
  {
    title: { cs: "Polévka", en: "Soup", de: "Suppe" },
    subtitle: "Polévka – Suppe",
    items: [
      { ...csDe("Dle denní nabídky", "Nach Tagesangebot"), allergens: [1], price: 75 },
    ],
  },
  {
    title: { cs: "Hlavní jídla", en: "Main courses", de: "Hauptgerichte" },
    items: [
      { ...csDe("Kachna pečená, červené, bílé zelí, knedlík", "Entenbraten, Rot und Weisskraut, Knödel"), weight: "1/4", allergens: [1, 3, 7], price: 298 },
      { ...csDe("Talíř „Selský dvůr“, červené a bílé zelí, knedlík (kachna, vepřová krkovička, uzené)", "„Bauernhof“ – Teller (Entenbraten, Schweinekamm, Rauchfleisch), Weiss und Rot Kraut, Knödel"), weight: "350g", allergens: [1, 3, 7], price: 335 },
      { ...csDe("Svíčková na smetaně s hovězím masem, knedlík", "Rinderlendenbraten in Sahnesauce, Knödel"), weight: "200g", allergens: [1, 3, 7, 9], price: 275 },
      { ...csDe("Pečená vepřová krkovička, červené, bílé zelí, knedlík", "Gebratene Schweinekamm, Rot und Weiss Kraut, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 195 },
      { ...csDe("Uzené maso, červené, bílé zelí, knedlík", "Rauchfleisch, Rot und Weisskraut, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 198 },
    ],
  },
  {
    title: { cs: "Dančí speciality", en: "Fallow deer specialties", de: "Dammhirschspezialitäten" },
    subtitle: "Dančí speciality – Dammhirschspezialitäten",
    items: [
      { ...csDe("Zvěřinový guláš, knedlík", "Hirschgulasch, Knödel"), weight: "200g", allergens: [1, 3, 7], price: 250 },
      { ...csDe("Dančí steak na žampionech, brambor", "Dammhirschsteak auf Champignons, Kartoffeln"), weight: "200g", allergens: [1], price: 339 },
      { ...csDe("Dančí medailonky na víně se špekem, brambor", "Dammhirschmedaillons auf Wein mit Speck, Kartoffeln"), weight: "200g", allergens: [1], price: 325 },
      { ...csDe("Dančí medailonky na švestkách, brambor", "Dammhirschmedaillons auf Pflaumen, Kartoffeln"), weight: "200g", allergens: [1], price: 315 },
    ],
  },
  {
    title: { cs: "Speciality", en: "Specialties", de: "Spezialitäten" },
    items: [
      { ...csDe("Smažený vepřový řízek, brambor", "Panierte Schweineschnitzel, Kartoffeln"), weight: "200g", allergens: [1, 3], price: 238 },
      { ...csDe("Vepřové medailonky s omáčkou ze zeleného pepře, brambor", "Schweinemedaillons mit Pfeffersauce, Kartoffeln"), weight: "200g", allergens: [1], price: 275 },
      { ...csDe("Restovaná játra, brambor", "Geröstete Leber, Kartoffeln"), weight: "200g", allergens: [1], price: 218 },
      { ...csDe("Filet ze pstruha, bylinkové máslo, brambor", "Lachsforelle mit Kräuterbutter, Kartoffeln"), weight: "200g", allergens: [4], price: 255 },
      { ...csDe("Filet z candáta, grilovaná zelenina, brambor", "Zander Filet mit Grill Gemüse, Kartoffeln"), weight: "200g", allergens: [4], price: 345 },
      { ...csDe("Smažený kuřecí řízek, brambor", "Paniertes Hähnchenschnitzel, Kartoffeln"), weight: "200g", allergens: [1, 3], price: 235 },
      { ...csDe("Plněná kuřecí kapsa šunkou, sýrem „CORDON BLEU“, brambor", "Gefüllte Hähnchenbrust mit Schinken und Käse „CORDON BLEU“, Kartoffeln"), weight: "200g", allergens: [1, 3], price: 248 },
      { ...csDe("Smažený sýr, tatarská omáčka, brambor", "Panierter Käse, Tatarsauce, Kartoffeln"), weight: "200g", allergens: [1, 3, 7], price: 225 },
    ],
  },
  {
    title: { cs: "Zeleninové saláty", en: "Vegetable salads", de: "Gemüsesalate" },
    subtitle: "Zeleninové saláty – Gemüsesalate",
    items: [
      { ...csDe("Zeleninový salát s kuřecím masem, toast", "Gemüsesalat mit Hähnchenfleisch, Toast"), weight: "350g", allergens: [1, 7, 10], price: 175 },
      { ...csDe("Zeleninový salát s grilovaným camembertem, toast", "Gemüsesalat mit gegrilltem Camembert, Toast"), weight: "350g", allergens: [1, 7, 10], price: 155 },
      { ...csDe("Šopský salát", "Gemüsesalat mit Schafskäse"), weight: "250g", allergens: [7], price: 95 },
    ],
  },
  {
    title: { cs: "Přílohy", en: "Side dishes", de: "Beilagen" },
    subtitle: "Přílohy – Beilagen",
    items: [
      { ...csDe("Vařené brambory", "Gekochte Kartoffeln"), price: 65 },
      { ...csDe("Opékané brambory", "Bratkartoffeln"), price: 65 },
      { ...csDe("Kynutý knedlík", "Hefeteig Knödel"), allergens: [1, 3, 7], price: 65 },
      { ...csDe("Hranolky", "Pommes Frites"), price: 65 },
      { ...csDe("Krokety", "Kroketten"), price: 65 },
      { ...csDe("Rýže", "Reis"), price: 50 },
      { ...csDe("Grilovaná zelenina", "Gegrilltes Gemüse"), price: 69 },
      { ...csDe("Pečivo", "Gebäck"), allergens: [1], price: 25 },
      { ...csDe("Tatarka, kečup", "Tatarsauce, Ketchup"), price: 30 },
      { ...csDe("Brusinky", "Preiselbeeren"), price: 35 },
      { ...csDe("Žampionová omáčka", "Champignonssosse"), allergens: [1], price: 50 },
      { ...csDe("Vepřová šťáva", "Schweinesauce"), allergens: [1], price: 40 },
      { ...csDe("Vařené zelí / porce", "Gekochtes Kraut / Portion"), allergens: [1], price: 35 },
      { ...csDe("Menu box", "Menu box"), price: 15 },
    ],
  },
  {
    title: { cs: "Dětská jídla", en: "Children's meals", de: "Kinderspeisen" },
    subtitle: "Dětská jídla – Kinderspeisen",
    items: [
      { ...csDe("Kuřecí řízek, brambor", "Paniertes Hähnchenschnitzel, Kartoffeln"), weight: "100g", allergens: [1, 3], price: 141 },
      { ...csDe("Přírodní kuřecí řízek, brambor", "Hähnchenschnitzel Natur, Kartoffeln"), weight: "100g", price: 135 },
      { ...csDe("Vepřový řízek, brambor", "Paniertes Schweineschnitzel, Kartoffeln"), weight: "100g", allergens: [1, 3], price: 143 },
      { ...csDe("Smažený sýr, brambor, tatarka", "Panierter Käse, Tatarsauce, Kartoffeln"), weight: "100g", allergens: [1, 3, 7], price: 135 },
      { ...csDe("Knedlík s omáčkou", "Knödel mit Sauce"), weight: "3 ks", allergens: [1, 3, 7, 9], price: 85 },
    ],
  },
  {
    title: { cs: "Moučníky", en: "Desserts", de: "Nachtisch" },
    subtitle: "Moučníky – Nachtisch",
    items: [
      { ...csDe("Domácí jablečný závin", "Hausgemachte Apfelstrudel"), allergens: [1, 3, 7, 8], price: 65 },
      { ...csDe("Domácí jablečný závin se šlehačkou", "Hausgemachte Apfelstrudel mit Sahne"), allergens: [1, 3, 7, 8], price: 80 },
      { ...csDe("Palačinka s ovocem a šlehačkou", "Eierkuchen mit Obst, Sahne"), allergens: [1, 3, 7], price: 95 },
      { ...csDe("Palačinka s ovocem a zmrzlinou, šlehačka", "Eierkuchen mit Obst und Eis, Sahne"), allergens: [1, 3, 7], price: 105 },
      { ...csDe("Zmrzlinový pohár (míchaná zmrzlina, ovoce, šlehačka)", "Eisbecher (gemischtes Eis, Obst, Sahne)"), allergens: [3, 7], price: 99 },
      { ...csDe("Zmrzlina (3 kopečky)", "Eiskugel (3 Stück)"), allergens: [3, 7], price: 65 },
    ],
  },
  {
    title: { cs: "Teplé nápoje", en: "Hot drinks", de: "Warme Getränke" },
    subtitle: "Teplé nápoje – Warme Getränke",
    items: [
      { ...csDe("Turecká káva", "Türkischer Kaffee"), price: 50 },
      { ...csDe("Překapávaná káva s mlékem", "Filterkaffee mit Milch"), allergens: [7], price: 55 },
      { ...csDe("Espresso", "Espresso"), allergens: [7], price: 60 },
      { ...csDe("Cappuccino", "Cappuccino"), price: 65 },
      { ...csDe("Caffè latte", "Caffè Latte"), price: 72 },
      { ...csDe("Vídeňská káva", "Wiener Kaffee"), allergens: [7], price: 60 },
      { ...csDe("Alžírská káva", "Algerischer Kaffee"), allergens: [3, 7], price: 80 },
      { ...csDe("Irská káva", "Irish Coffee"), allergens: [1, 7], price: 85 },
      { ...csDe("Horká čokoláda", "Heiße Schokolade"), allergens: [7], price: 55 },
      { ...csDe("Šlehačka", "Schlagsahne"), allergens: [7], price: 20 },
      { ...csDe("Čaj", "Tee"), price: 40 },
      { ...csDe("Grog (0,04 l rumu)", "Grog (0,04 l Rum)"), allergens: [1], price: 70 },
      { ...csDe("Svařené víno", "Glühwein"), allergens: [12], price: 65 },
    ],
  },
  {
    title: { cs: "Nealkoholické nápoje", en: "Soft drinks", de: "Alkoholfreie Getränke" },
    subtitle: "Nealkoholické nápoje – Alkoholfreie Getränke",
    items: [
      { ...csDe("Džus", "Saft"), weight: "0,3l", price: 49 },
      { ...csDe("Džus", "Saft"), weight: "0,5l", price: 69 },
      { ...csDe("Fanta, Coca-Cola, Sprite, Kinley Tonic, Spezi", "Fanta, Coca-Cola, Sprite, Kinley Tonic, Spezi"), weight: "0,3l", price: 49 },
      { ...csDe("Fanta, Coca-Cola, Sprite, Kinley Tonic, Spezi", "Fanta, Coca-Cola, Sprite, Kinley Tonic, Spezi"), weight: "0,5l", price: 69 },
      { ...csDe("Coca-Cola light", "Coca-Cola light"), weight: "0,33l", price: 59 },
      { ...csDe("Jablečný střik", "Apfelschorle"), weight: "0,3l", price: 40 },
      { ...csDe("Jablečný střik", "Apfelschorle"), weight: "0,5l", price: 55 },
      { ...csDe("Kofola", "Kofola"), weight: "0,3l", price: 30 },
      { ...csDe("Kofola", "Kofola"), weight: "0,4l", price: 35 },
      { ...csDe("Kofola", "Kofola"), weight: "0,5l", price: 45 },
      { ...csDe("Natura, minerální voda", "Natura, Mineralwasser"), weight: "0,25l", price: 39 },
      { ...csDe("Sodovka", "Sodawasser"), weight: "0,3l", price: 25 },
      { ...csDe("Sodovka", "Sodawasser"), weight: "0,5l", price: 35 },
    ],
  },
  {
    title: { cs: "Pivo", en: "Beer", de: "Bier" },
    subtitle: "Pivo – Bier",
    items: [
      { ...csDe("Plzeňský Prazdroj 12°, točený", "Pilsner Urquell 12°, vom Fass"), weight: "0,5l", allergens: [1], price: 60 },
      { ...csDe("Plzeňský Prazdroj 12°, točený", "Pilsner Urquell 12°, vom Fass"), weight: "0,3l", allergens: [1], price: 45 },
      { ...csDe("Bernard 11°, točený", "Bernard 11°, vom Fass"), weight: "0,5l", allergens: [1], price: 50 },
      { ...csDe("Bernard 11°, točený", "Bernard 11°, vom Fass"), weight: "0,3l", allergens: [1], price: 38 },
      { ...csDe("Bernard černý 12°, točený", "Bernard dunkles Bier 12°, vom Fass"), weight: "0,5l", allergens: [1], price: 50 },
      { ...csDe("Bernard černý 12°, točený", "Bernard dunkles Bier 12°, vom Fass"), weight: "0,3l", allergens: [1], price: 38 },
      { ...csDe("Řezané pivo, točené", "Halbdunkles Bier, vom Fass"), weight: "0,5l", allergens: [1], price: 50 },
      { ...csDe("Řezané pivo, točené", "Halbdunkles Bier, vom Fass"), weight: "0,3l", allergens: [1], price: 38 },
      { ...csDe("Radler, točený", "Radler, vom Fass"), weight: "0,5l", allergens: [1], price: 50 },
      { ...csDe("Radler, točený", "Radler, vom Fass"), weight: "0,3l", allergens: [1], price: 35 },
      { ...csDe("Birell světlý, nealkoholické", "Birell hell, alkoholfrei"), weight: "0,5l", allergens: [1], price: 48 },
      { ...csDe("Bernard švestka, nealkoholické", "Bernard Pflaume, alkoholfrei"), weight: "0,5l", price: 55 },
      { ...csDe("Bernard švestka, nealkoholické", "Bernard Pflaume, alkoholfrei"), weight: "0,3l", price: 39 },
    ],
  },
  {
    title: { cs: "Víno a aperitivy", en: "Wine and aperitifs", de: "Wein und Aperitifs" },
    subtitle: "Víno a aperitivy – Wein und Aperitifs",
    items: [
      { ...csDe("Bílé víno – Müller Thurgau", "Weißwein – Müller Thurgau"), weight: "0,2l", price: 55 },
      { ...csDe("Červené víno – Frankovka", "Rotwein – Blaufränkisch"), weight: "0,2l", price: 55 },
      { ...csDe("Prosecco", "Prosecco"), weight: "0,2l", price: 55 },
      { ...csDe("Cinzano Bianco", "Cinzano Bianco"), weight: "0,1l", price: 65 },
      { ...csDe("Campari", "Campari"), weight: "0,1l", price: 80 },
      { ...csDe("Aperol Spritz", "Aperol Spritz"), price: 135 },
      { ...csDe("Campari Orange", "Campari Orange"), price: 145 },
      { ...csDe("Bohemia Sekt", "Bohemia Sekt"), weight: "0,75l", price: 295 },
    ],
  },
  {
    title: { cs: "Lihoviny", en: "Spirits", de: "Spirituosen" },
    subtitle: "Lihoviny – Spirituosen",
    items: [
      { ...csDe("Becherovka", "Becherovka"), weight: "0,04l", price: 55 },
      { ...csDe("Hruškovice", "Birnenschnaps"), weight: "0,04l", price: 55 },
      { ...csDe("Slivovice", "Pflaumenschnaps"), weight: "0,04l", price: 55 },
      { ...csDe("Fernet", "Fernet"), weight: "0,04l", price: 50 },
      { ...csDe("Fernet Citrus", "Fernet Citrus"), weight: "0,04l", price: 50 },
      { ...csDe("Božkov Originál", "Božkov Originál"), weight: "0,04l", allergens: [1], price: 45 },
      { ...csDe("Zelená", "Pfefferminzlikör"), weight: "0,04l", price: 45 },
      { ...csDe("Fíková vodka", "Feigenvodka"), weight: "0,04l", price: 45 },
      { ...csDe("Pražská vodka", "Prager Wodka"), weight: "0,04l", price: 50 },
      { ...csDe("Finská vodka", "Finnischer Wodka"), weight: "0,04l", price: 55 },
      { ...csDe("Vaječný koňak", "Eierlikör"), weight: "0,04l", allergens: [3, 7], price: 45 },
      { ...csDe("Griotte", "Griotte"), weight: "0,04l", price: 45 },
      { ...csDe("Gin Beefeater", "Gin Beefeater"), weight: "0,04l", price: 65 },
      { ...csDe("Jägermeister", "Jägermeister"), weight: "0,04l", price: 55 },
      { ...csDe("Metaxa *****", "Metaxa *****"), weight: "0,04l", price: 75 },
      { ...csDe("Napoleon Cognac", "Napoleon Cognac"), weight: "0,04l", price: 55 },
      { ...csDe("Whisky Jim Beam", "Whisky Jim Beam"), weight: "0,04l", allergens: [1], price: 65 },
      { ...csDe("Whisky Jack Daniel's", "Whisky Jack Daniel's"), weight: "0,04l", allergens: [1], price: 70 },
      { ...csDe("Whisky Tullamore Dew", "Whisky Tullamore Dew"), weight: "0,04l", allergens: [1], price: 55 },
      { ...csDe("Whisky Jameson", "Whisky Jameson"), weight: "0,04l", allergens: [1], price: 60 },
    ],
  },
];

/** Ochutnávka jídelního lístku na úvodní stránku (vždy první část názvu bez příloh). */
export function getFeaturedDishes(sections: MenuSection[]): MenuItem[] {
  const picks = ["Kachna pečená", "Svíčková na smetaně", "Zvěřinový guláš", "Filet z candáta", "Domácí jablečný závin"];
  const items = sections.flatMap((section) => section.items);
  const beforeComma = (value: string) => value.split(",")[0];

  return picks.flatMap((pick) => {
    const item = items.find((i) => i.name.cs.startsWith(pick));
    if (!item) return [];
    const name = Object.fromEntries(Object.entries(item.name).map(([l, n]) => [l, beforeComma(n)]));
    return [{ ...item, name, de: item.de && beforeComma(item.de) }];
  });
}
