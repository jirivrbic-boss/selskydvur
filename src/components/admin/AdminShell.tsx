"use client";

import { HelpButton } from "@/components/admin/HelpButton";
import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";
import { useInbox } from "@/components/admin/InboxContext";
import { decorativeAssets } from "@/lib/assets";
import type { Permission } from "@/types/firestore";

interface Item {
  href: string;
  label: string;
  need?: Permission | "owner";
  count?: number;
  /** Kratší název do spodní lišty. */
  short?: string;
  /** Na telefonu je ve spodní liště. */
  icon?: string;
}

const icons = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  clock: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2",
  more: "M4 7h16M4 12h16M4 17h16",
};

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  );
}

function Count({ value }: { value?: number }) {
  return value ? <span className="rounded bg-brick px-1.5 py-0.5 text-sm font-semibold leading-none text-cream">{value}</span> : null;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile, isOwner, can, signOut } = useAuth();
  const { reservations, messages, questions } = useInbox();
  const [open, setOpen] = useState(false);
  const count = (...types: string[]) => reservations.filter((r) => types.includes(r.type)).length;

  const groups: { title?: string; items: Item[] }[] = [
    { items: [{ href: "/admin", label: "Přehled", icon: icons.home }] },
    {
      title: "Rezervace",
      items: [
        { href: "/admin/rezervace/penzion", label: "Penzion", need: "reservations", count: count("room") },
        { href: "/admin/rezervace/stoly", label: "Stoly", need: "reservations", count: count("table") },
        { href: "/admin/rezervace/akce", label: "Svatby a akce", need: "reservations", count: count("wedding", "event") },
        { href: "/admin/kalendar", label: "Kalendář", need: "calendar" },
      ],
    },
    {
      title: "Hosté píšou",
      items: [
        { href: "/admin/zpravy", label: "Zprávy", need: "messages", count: messages.length, icon: icons.mail },
        { href: "/admin/dotazy", label: "Veřejné dotazy", need: "faq", count: questions.length },
        { href: "/admin/odeslat-email", label: "Odeslat e-mail", need: "messages" },
      ],
    },
    {
      title: "Web",
      items: [
        { href: "/admin/provozni-doba", label: "Provozní doba", short: "Provoz", need: "hours", icon: icons.clock },
        { href: "/admin/aktuality", label: "Aktuality", need: "news" },
        { href: "/admin/newsletter", label: "Newsletter", need: "news" },
        { href: "/admin/cenik", label: "Ceníky", need: "prices" },
        { href: "/admin/oprava-stranek", label: "Oprava stránek", need: "texts" },
        { href: "/admin/texty", label: "Texty webu", need: "texts" },
        { href: "/admin/spravci", label: "Správci", need: "owner" },
      ],
    },
  ];
  const allowed = (item: Item) => !item.need || (item.need === "owner" ? isOwner : can(item.need));
  const visible = groups.map((g) => ({ ...g, items: g.items.filter(allowed) })).filter((g) => g.items.length);
  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  const bar = visible.flatMap((g) => g.items).filter((i) => i.icon);
  if (can("reservations")) {
    const first = (["penzion", "stoly", "akce"] as const).find((_, i) => [count("room"), count("table"), count("wedding", "event")][i] > 0);
    bar.splice(1, 0, {
      href: `/admin/rezervace/${first ?? "penzion"}`,
      label: "Rezervace",
      count: reservations.length,
      icon: icons.calendar,
    });
  }

  return (
    <div className="min-h-screen bg-paper lg:flex">
      <aside
        id="admin-nav"
        className={`${open ? "fixed inset-0 z-40 flex pb-20" : "hidden"} shrink-0 flex-col overflow-y-auto bg-wood-deep text-cream lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:pb-0`}
      >
        <Link href="/admin" onClick={() => setOpen(false)} className="px-6 py-6">
          <Image src={decorativeAssets.logo} alt="Selský dvůr" width={575} height={88} className="h-7 w-auto brightness-0 invert" />
        </Link>
        <nav className="flex-1 px-3">
          {visible.map((group, i) => (
            <div key={i} className="mb-5">
              {group.title && <p className="px-3 pb-1 text-sm text-cream/65">{group.title}</p>}
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-md px-3 font-medium ${
                    isActive(item.href) ? "bg-ochre text-wood-deep" : "text-cream/90 hover:bg-cream/10"
                  }`}
                >
                  {item.label}
                  <Count value={item.count} />
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="px-6 py-6">
          <p className="truncate font-semibold">{profile?.displayName || profile?.email}</p>
          <p className="text-sm text-cream/75">{isOwner ? "Hlavní administrátor" : "Administrátor"}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/" className="underline underline-offset-4 hover:text-ochre">Zpět na web</Link>
            <button type="button" onClick={() => signOut()} className="cursor-pointer underline underline-offset-4 hover:text-ochre">
              Odhlásit se
            </button>
          </div>
        </div>
      </aside>

      <main className="relative min-w-0 flex-1 px-5 pb-28 pt-7 md:px-10 lg:py-10">
        <HelpButton />
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>

      <nav aria-label="Rychlé menu" className="fixed inset-x-0 bottom-0 z-50 flex border-t border-cream/15 bg-wood-deep pb-[env(safe-area-inset-bottom)] text-cream lg:hidden">
        {bar.map((item) => {
          const active = !open && (item.label === "Rezervace" ? pathname.startsWith("/admin/rezervace") : isActive(item.href));
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[0.72rem] font-medium ${active ? "text-ochre" : ""}`}
            >
              <Icon path={item.icon!} />
              <span className="max-w-full truncate px-0.5">{item.short ?? item.label}</span>
              <span className="absolute left-1/2 top-1.5 ml-1.5"><Count value={item.count} /></span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="admin-nav"
          className={`flex h-16 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-[0.72rem] font-medium ${open ? "text-ochre" : ""}`}
        >
          <Icon path={icons.more} />
          Více
        </button>
      </nav>
    </div>
  );
}
