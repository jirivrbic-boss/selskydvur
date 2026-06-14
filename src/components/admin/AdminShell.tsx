"use client";

import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";

const adminLinks = [
  { href: "/admin", labelKey: "nav.dashboard", exact: true as const },
  { href: "/admin/rezervace", labelKey: "nav.reservations", exact: false as const },
  { href: "/admin/dotazy", labelKey: "nav.inquiries", exact: false as const },
  { href: "/admin/smeny", labelKey: "nav.shifts", exact: false as const },
  { href: "/admin/udalosti", labelKey: "nav.events", exact: false as const },
  { href: "/admin/uzivatele", labelKey: "nav.users", exact: false as const },
  { href: "/admin/cms", labelKey: "nav.cms", exact: false as const },
] as const;

const employeeLinks = [
  { href: "/admin", labelKey: "nav.dashboard", exact: true as const },
  { href: "/admin/smeny", labelKey: "nav.myShifts", exact: false as const },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const { profile, isAdmin, signOut } = useAuth();
  const links = isAdmin ? adminLinks : employeeLinks;

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="flex w-64 shrink-0 flex-col border-r border-wood-light/30 bg-wood-deep text-cream">
        <div className="border-b border-wood-dark/50 px-5 py-6">
          <p className="font-serif text-lg">Selský dvůr</p>
          <p className="mt-1 text-xs text-cream/60">{t("portalTitle")}</p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {links.map(({ href, labelKey, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`block rounded-lg px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-cream/15 font-medium text-cream"
                    : "text-cream/75 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {t(labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-wood-dark/50 p-4 text-sm">
          <p className="truncate text-cream/90">{profile?.displayName || profile?.email}</p>
          <p className="text-xs capitalize text-cream/50">{profile?.role}</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/" className="text-xs text-cream/70 underline hover:text-cream">
              {t("backToSite")}
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="text-left text-xs text-cream/70 underline hover:text-cream"
            >
              {t("logout")}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-wood-light/30 bg-cream px-6 py-4">
          <h1 className="font-serif text-2xl text-wood-deep">{t("portalTitle")}</h1>
        </header>
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
