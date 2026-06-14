import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Selský dvůr Nový Drahov",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
