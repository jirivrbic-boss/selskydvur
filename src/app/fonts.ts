import { Commissioner, Podkova } from "next/font/google";

export const display = Podkova({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-podkova",
  display: "swap",
});

export const text = Commissioner({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-commissioner",
  display: "swap",
});
