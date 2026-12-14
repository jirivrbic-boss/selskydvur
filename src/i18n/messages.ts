import "server-only";
import { fetchDoc } from "@/lib/server/firestore-rest";
import { trips } from "@/lib/trips-data";
import type { Locale } from "./config";

export type Tree = { [key: string]: string | Tree };

/** Výchozí texty ze souborů, bez úprav z administrace. */
export async function getDefaultMessages(locale: Locale): Promise<Tree> {
  const messages = (await import(`../../messages/${locale}.json`)).default as Tree;
  const tripItems: Tree = {};
  for (const trip of trips) {
    tripItems[trip.id] = {
      name: trip.name[locale] ?? trip.name.cs,
      description: trip.description[locale] ?? trip.description.cs,
    };
  }
  return { ...messages, tripItems };
}

/** Přepíše výchozí texty tím, co správce uložil v administraci (klíče tvaru „home.heroTitle“). */
export function applyOverrides(messages: Tree, overrides: Record<string, unknown>): Tree {
  const result = structuredClone(messages);
  for (const [path, value] of Object.entries(overrides)) {
    if (typeof value !== "string" || !value.trim()) continue;
    const keys = path.split(".");
    const last = keys.pop()!;
    let node: string | Tree | undefined = result;
    for (const key of keys) node = typeof node === "object" ? node[key] : undefined;
    if (typeof node === "object" && typeof node[last] === "string") node[last] = value;
  }
  return result;
}

export async function getSiteMessages(locale: Locale) {
  const [messages, saved] = await Promise.all([
    getDefaultMessages(locale),
    fetchDoc<{ values?: Record<string, string> }>(`texts/${locale}`),
  ]);
  return applyOverrides(messages, saved?.values ?? {});
}
