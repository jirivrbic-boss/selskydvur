import type { Metadata } from "next";
import { siteUrl } from "@/lib/server/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Selský dvůr Nový Drahov",
    template: "%s | Selský dvůr Nový Drahov",
  },
  openGraph: {
    siteName: "Selský dvůr Nový Drahov",
    type: "website",
    images: [{ url: "/Fotky/Exterier_Dvur/DSC_7546.jpg", width: 1920, height: 720 }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
