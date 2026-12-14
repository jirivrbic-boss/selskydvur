import "server-only";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { languageVersions, type PublicPage } from "@/lib/pages";

type Namespace =
  | "news" | "faq" | "gallery" | "pension" | "reviews" | "restaurant" | "reservation" | "events" | "trips" | "contact" | "privacy";

/** Titulek, popis a jazykové verze stránky pro vyhledávače. */
export async function pageMeta(params: Promise<{ locale: string }>, namespace: Namespace, path: PublicPage): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace });
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: { canonical: `/${locale}${path}`, languages: languageVersions(path) },
  };
}
