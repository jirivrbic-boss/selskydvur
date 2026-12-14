"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { navItems } from "@/lib/navigation";
import { decorativeAssets } from "@/lib/assets";
import { contact } from "@/lib/contact";
import { localeNames, type Locale } from "@/i18n/config";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 bg-cream">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 xl:h-20">
        <Link href="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <Image
            src={decorativeAssets.logo}
            alt="Selský dvůr"
            width={575}
            height={88}
            className="h-6 w-auto sm:h-8 xl:h-9"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-5 xl:flex">
          {navItems
            .filter((item) => item.href !== "/" && item.href !== "/recenze")
            .map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`border-b-[3px] py-1 text-[0.95rem] font-medium transition-colors hover:border-ochre ${
                    active ? "border-brick" : "border-transparent"
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageDropdown />
          <Link href="/rezervace" className="btn-primary hidden px-4 py-2 text-[0.95rem] sm:inline-flex">
            {t("reservation")}
          </Link>
          <button
            type="button"
            className="-mr-2 p-2 xl:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? t("menuClose") : t("menuOpen")}
          >
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path
                strokeLinecap="round"
                strokeWidth={2}
                d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 7h16M4 12h16M4 17h16"}
              />
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto bg-cream px-5 pb-10 pt-4 xl:hidden"
        >
          <ul>
            {navItems.map((item) => (
              <li key={item.href} className="border-b border-wood-light/40">
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`block py-3 font-serif text-2xl font-semibold ${
                    pathname === item.href ? "text-brick" : ""
                  }`}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/rezervace" onClick={() => setMobileOpen(false)} className="btn-primary mt-6 w-full">
            {t("reservation")}
          </Link>
          <a href={contact.phoneHref} className="btn-secondary mt-3 w-full">
            {contact.phone}
          </a>
        </nav>
      )}
    </header>
  );
}

function LanguageDropdown() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const current = useLocale() as Locale;
  const locales = Object.entries(localeNames) as [Locale, string][];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-md px-2 py-2 font-medium hover:bg-paper"
        aria-expanded={open}
        aria-label={`${t("language")}: ${localeNames[current]}`}
      >
        {current === "uk" ? "UA" : current.toUpperCase()}
        <svg className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <ul className="absolute right-0 top-full z-50 mt-1 min-w-40 rounded-md border border-wood-light/60 bg-cream py-1 shadow-lg">
          {locales.map(([locale, label]) => (
            <li key={locale}>
              <Link
                href={pathname}
                locale={locale}
                onClick={() => setOpen(false)}
                aria-current={locale === current ? "true" : undefined}
                className={`block px-4 py-2 hover:bg-paper ${locale === current ? "font-bold" : ""}`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
