"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { navItems } from "@/lib/navigation";
import { localeNames, type Locale } from "@/i18n/config";
import { useEffect, useRef, useState } from "react";

const localeFlags: Record<Locale, string> = {
  cs: "🇨🇿",
  en: "🇬🇧",
  de: "🇩🇪",
  uk: "🇺🇦",
};

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-wood-light/30 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/Fotky/Grafika_Assets/logo_cz.png"
            alt="Selský dvůr"
            width={160}
            height={48}
            className="h-10 w-auto object-contain md:h-12"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link rounded-lg px-2.5 py-2 text-sm ${
                pathname === item.href ? "bg-wood-light/20 font-semibold" : ""
              }`}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageDropdown />
          <Link href="/rezervace" className="btn-primary hidden px-4 py-2 text-sm sm:inline-flex">
            {t("reservation")}
          </Link>
          <button
            type="button"
            className="rounded-lg border border-wood-light/40 p-2 xl:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            <svg className="h-6 w-6 text-wood-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-wood-light/20 bg-cream px-4 py-4 xl:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`nav-link rounded-lg px-3 py-2 ${
                  pathname === item.href ? "bg-wood-light/20 font-semibold" : ""
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
            <Link
              href="/rezervace"
              onClick={() => setMobileOpen(false)}
              className="btn-primary mt-2 text-center"
            >
              {t("reservation")}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

function LanguageDropdown() {
  const pathname = usePathname();
  const locales = Object.entries(localeNames) as [Locale, string][];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-lg border border-wood-light/40 bg-paper px-3 py-2 text-sm text-wood-dark transition hover:bg-wood-light/20"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span>🌐</span>
        <svg className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-50 mt-1 min-w-[160px] overflow-hidden rounded-xl border border-wood-light/30 bg-cream py-1 shadow-lg"
        >
          {locales.map(([locale, label]) => (
            <li key={locale}>
              <Link
                href={pathname}
                locale={locale}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-wood-dark transition hover:bg-wood-light/20"
              >
                <span>{localeFlags[locale]}</span>
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
