import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { languageVersions, publicPages } from "@/lib/pages";
import { siteUrl } from "@/lib/server/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return publicPages.flatMap((path) => {
    const languages = Object.fromEntries(Object.entries(languageVersions(path)).map(([lang, url]) => [lang, base + url]));
    return routing.locales.map((locale) => ({ url: `${base}/${locale}${path}`, alternates: { languages } }));
  });
}
