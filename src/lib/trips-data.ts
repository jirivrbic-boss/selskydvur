import tripsJson from "@/data/trips.json";

export type TripType =
  | "nature"
  | "monument"
  | "spa"
  | "summer"
  | "experience"
  | "culture"
  | "gourmet";

export interface Trip {
  id: string;
  city: string;
  type: TripType;
  name: Record<string, string>;
  description: Record<string, string>;
  mapsQuery: string;
}

export const trips: Trip[] = tripsJson as Trip[];

export const tripCities = [...new Set(trips.map((t) => t.city))].sort((a, b) =>
  a.localeCompare(b, "cs")
);

export const tripTypes: TripType[] = [
  "nature",
  "monument",
  "spa",
  "summer",
  "experience",
  "culture",
  "gourmet",
];

export function getMapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
