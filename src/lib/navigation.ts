export const navItems = [
  { href: "/", key: "home" as const },
  { href: "/aktuality", key: "news" as const },
  { href: "/penzion", key: "pension" as const },
  { href: "/restaurace", key: "restaurant" as const },
  { href: "/vylety", key: "trips" as const },
  { href: "/udalosti", key: "events" as const },
  { href: "/galerie", key: "gallery" as const },
  { href: "/recenze", key: "reviews" as const },
  { href: "/dotazy", key: "faq" as const },
  { href: "/kontakt", key: "contact" as const },
] as const;

export type NavKey = (typeof navItems)[number]["key"];
