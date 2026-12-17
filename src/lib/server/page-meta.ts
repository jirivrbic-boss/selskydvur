import "server-only";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { languageVersions, type PublicPage } from "@/lib/pages";

type Namespace =
  | "news" | "faq" | "gallery" | "pension" | "reviews" | "restaurant" | "reservation" | "events" | "trips" | "contact" | "privacy";
type SeoKey = Namespace | "home";

const ogLocales: Record<string, string> = { cs: "cs_CZ", en: "en_GB", de: "de_DE" };
const defaultImage = "/Fotky/Exterier_Dvur/DSC_7546.jpg";

/** Titulek, popis, náhled pro sdílení a jazykové verze stránky pro vyhledávače. */
export async function seoMeta(locale: string, key: SeoKey, path: PublicPage, image = defaultImage): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo" });
  const title = t(`${key}.title`);
  const description = t(`${key}.description`);
  const url = `/${locale}${path}`;
  return {
    title: key === "home" ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageVersions(path) },
    openGraph: {
      title,
      description,
      url,
      siteName: "Selský dvůr Nový Drahov",
      type: "website",
      locale: ogLocales[locale] ?? "cs_CZ",
      alternateLocale: Object.entries(ogLocales).filter(([l]) => l !== locale).map(([, v]) => v),
      images: [{ url: image, alt: "Selský dvůr Nový Drahov" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export async function pageMeta(params: Promise<{ locale: string }>, namespace: Namespace, path: PublicPage): Promise<Metadata> {
  const { locale } = await params;
  return seoMeta(locale, namespace, path);
}
