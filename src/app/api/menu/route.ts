import type { NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { menuPdf } from "@/lib/server/menu-pdf";

const names = { cs: "jidelni-listek", en: "menu", de: "speisekarte", uk: "menu-uk" } as const;

/** Jídelní lístek ke stažení: /api/menu?lang=cs */
export async function GET(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  const locale = hasLocale(routing.locales, lang) ? lang : routing.defaultLocale;
  const pdf = await menuPdf(locale);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${names[locale]}-selsky-dvur.pdf"`,
      "Cache-Control": "public, max-age=60",
    },
  });
}
