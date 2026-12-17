import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { languageVersions, publicPages } from "@/lib/pages";
import { siteUrl } from "@/lib/server/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return publicPages.flatMap((path) => {
    const languages = Object.fromEntries(Object.entries(languageVersions(path)).map(([lang, url]) => [lang, base + url]));
    return routing.locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      alternates: { languages },
      changeFrequency: path === "" || path === "/aktuality" || path === "/udalosti" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : ["/penzion", "/restaurace", "/rezervace"].includes(path) ? 0.9 : path === "/soukromi" ? 0.2 : 0.6,
    }));
  });
}
