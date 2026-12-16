"use client";

import { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/routing";
import { Header } from "@/components/layout/Header";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Footer } from "@/components/layout/Footer";
import { LiveEditGate } from "@/components/layout/LiveEditGate";
import { ImageSwapProvider } from "@/components/ui/ImageSwaps";
import { CookieBar } from "@/components/consent/CookieBar";
import { VisitCounter } from "@/components/layout/VisitCounter";

type Props = {
  children: ReactNode;
  announcement?: string;
  openingHours?: ReactNode;
  imageSwaps?: Record<string, string>;
};

export function SiteChrome({ children, announcement, openingHours, imageSwaps = {} }: Props) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <ImageSwapProvider swaps={imageSwaps}>
      {announcement && (
        <Link
          href="/aktuality"
          className="block bg-forest px-5 py-2.5 text-center font-semibold text-cream underline-offset-4 hover:underline"
        >
          {announcement}
        </Link>
      )}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer openingHours={openingHours} />
      <ChatWidget />
      <LiveEditGate />
      <CookieBar />
      <VisitCounter />
    </ImageSwapProvider>
  );
}
