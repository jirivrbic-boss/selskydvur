/** Stránky, které se počítají. Cokoliv jiného spadne do „jiné“, aby si nikdo nemohl vymyslet vlastní. */
export const trackedPages = {
  home: "Úvod",
  penzion: "Penzion",
  restaurace: "Restaurace",
  nabidka: "Jídelní lístek",
  rezervace: "Rezervace",
  udalosti: "Kalendář",
  aktuality: "Aktuality",
  galerie: "Galerie",
  vylety: "Výlety",
  recenze: "Recenze",
  dotazy: "Dotazy",
  kontakt: "Kontakt",
  newsletter: "Newsletter",
  soukromi: "Ochrana údajů",
  other: "Jiné",
} as const;
export type TrackedPage = keyof typeof trackedPages;

export const trafficSources = {
  direct: "Přímo na adresu",
  google: "Google",
  seznam: "Seznam",
  bing: "Bing",
  maps: "Mapy",
  facebook: "Facebook",
  instagram: "Instagram",
  booking: "Booking",
  tripadvisor: "Tripadvisor",
  other: "Jiné weby",
} as const;
export type TrafficSource = keyof typeof trafficSources;

export interface StatsDay {
  views?: number;
  visits?: number;
  pages?: Partial<Record<TrackedPage, number>>;
  sources?: Partial<Record<TrafficSource, number>>;
  devices?: { mobile?: number; desktop?: number };
  locales?: { cs?: number; en?: number; de?: number };
}
