import type { Localized } from "@/types/firestore";

export interface RoomType {
  id: string;
  name: Localized;
  beds: number;
  count: number;
}

export interface PriceRow {
  id: string;
  label: Localized;
  /** Hotový text ceny, např. „900 Kč“ nebo „zdarma“. */
  price: Localized;
}

export interface Pension {
  rooms: RoomType[];
  prices: PriceRow[];
}

const kc = (amount: string): Localized => ({ cs: `${amount} Kč` });

/** Výchozí stav, dokud ceník někdo neuloží v administraci. */
export const defaultPension: Pension = {
  rooms: [
    { id: "double", name: { cs: "Dvoulůžkový pokoj", en: "Double room", de: "Doppelzimmer", uk: "Двомісний номер" }, beds: 2, count: 11 },
    { id: "quad", name: { cs: "Čtyřlůžkový pokoj", en: "Four-bed room", de: "Vierbettzimmer", uk: "Чотиримісний номер" }, beds: 4, count: 5 },
  ],
  prices: [
    { id: "first", label: { cs: "1. noc / osoba + snídaně", en: "1st night / person + breakfast", de: "1. Nacht / Person + Frühstück", uk: "1-ша ніч / особа + сніданок" }, price: kc("900") },
    { id: "three", label: { cs: "3. a více nocí / osoba + snídaně", en: "3 or more nights / person + breakfast", de: "Ab 3 Nächten / Person + Frühstück", uk: "3 і більше ночей / особа + сніданок" }, price: kc("850") },
    { id: "child-small", label: { cs: "Děti 0–5 let + snídaně", en: "Children 0–5 + breakfast", de: "Kinder 0–5 Jahre + Frühstück", uk: "Діти 0–5 років + сніданок" }, price: { cs: "zdarma", en: "free", de: "kostenlos", uk: "безкоштовно" } },
    { id: "child", label: { cs: "Děti 5–13 let + snídaně", en: "Children 5–13 + breakfast", de: "Kinder 5–13 Jahre + Frühstück", uk: "Діти 5–13 років + сніданок" }, price: kc("550") },
    { id: "half-adult", label: { cs: "Polopenze dospělý", en: "Half board, adult", de: "Halbpension Erwachsene", uk: "Напівпансіон, дорослий" }, price: kc("+200") },
    { id: "half-child", label: { cs: "Polopenze děti", en: "Half board, child", de: "Halbpension Kinder", uk: "Напівпансіон, дитина" }, price: kc("+125") },
  ],
};
