import { routing } from "@/i18n/routing";

/** Veřejné stránky pro vyhledávače. */
export const publicPages = [
  "", "/aktuality", "/penzion", "/restaurace", "/vylety", "/udalosti", "/galerie",
  "/recenze", "/dotazy", "/kontakt", "/rezervace", "/soukromi",
] as const;
export type PublicPage = (typeof publicPages)[number];

/** Tatáž stránka v ostatních jazycích. */
export const languageVersions = (path: PublicPage) => ({
  ...Object.fromEntries(routing.locales.map((locale) => [locale, `/${locale}${path}`])),
  "x-default": `/${routing.defaultLocale}${path}`,
});
