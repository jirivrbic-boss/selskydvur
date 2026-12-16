import { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { display, text } from "@/app/fonts";
import { getHours, getNews } from "@/lib/server/public-data";
import { fetchDoc } from "@/lib/server/firestore-rest";
import { localize } from "@/lib/localized";
import { HoursTable } from "@/components/ui/OpeningHours";
import { SiteChrome } from "@/components/layout/SiteChrome";
import "../globals.css";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);
  const [allMessages, hours, news, images] = await Promise.all([
    getMessages(),
    getHours(),
    getNews(),
    fetchDoc<{ values?: Record<string, string> }>("settings/images"),
  ]);
  // Texty e-mailů používá jen server, do prohlížeče nepatří.
  const messages = Object.fromEntries(Object.entries(allMessages).filter(([name]) => name !== "mail"));
  const pinned = news.find((item) => item.pinned);

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${display.variable} ${text.variable}`}>
      <body className="flex min-h-screen flex-col">
        <NextIntlClientProvider messages={messages}>
          <SiteChrome
            announcement={pinned && localize(pinned.title, locale)}
            imageSwaps={images?.values ?? {}}
            openingHours={hours && <HoursTable hours={hours} locale={locale} compact />}
          >
            {children}
          </SiteChrome>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
