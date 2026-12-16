"use client";

import { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/routing";
import { Header } from "@/components/layout/Header";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Footer } from "@/components/layout/Footer";
import { LiveEditGate } from "@/components/layout/LiveEditGate";

type Props = {
  children: ReactNode;
  announcement?: string;
  openingHours?: ReactNode;
};

export function SiteChrome({ children, announcement, openingHours }: Props) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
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
    </>
  );
}
