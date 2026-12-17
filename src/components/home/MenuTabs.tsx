"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import type { MenuSection } from "@/lib/menu-data";

/** Lístek přímo na úvodu: záložky podle oddílů, jídla s cenou. */
export function MenuTabs({ sections, label }: { sections: MenuSection[]; label: string }) {
  const locale = useLocale();
  const start = Math.max(0, sections.findIndex((s) => s.title.cs.startsWith("Dančí")));
  const [open, setOpen] = useState(start);
  const section = sections[open];
  const title = (s: MenuSection) => s.title[locale] ?? s.title.cs;

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-14">
      <div role="tablist" aria-label={label} className="-mx-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:px-0">
        {sections.map((s, i) => (
          <button
            key={s.title.cs}
            type="button"
            role="tab"
            aria-selected={i === open}
            onClick={() => setOpen(i)}
            className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-4 py-2.5 text-left font-serif text-lg transition-colors ${
              i === open ? "bg-wood-deep text-cream" : "text-wood-dark hover:bg-paper-dark"
            }`}
          >
            {title(s)}
          </button>
        ))}
      </div>

      <ul key={open} role="tabpanel" aria-label={title(section)} className="rise-in columns-1 gap-12 md:columns-2">
        {section.items.map((item) => (
          <li key={`${item.name.cs}-${item.weight ?? ""}`} className="break-inside-avoid py-3">
            <p className="flex items-baseline gap-3 font-serif text-lg sm:text-xl">
              <span>
                {item.name[locale] ?? item.name.cs}
                {item.weight && <span className="whitespace-nowrap text-base text-wood-dark"> {item.weight}</span>}
              </span>
              <span className="min-w-6 flex-1 border-b-2 border-dotted border-wood-light" aria-hidden />
              <span className="whitespace-nowrap font-semibold text-olive">{item.price} Kč</span>
            </p>
            {locale !== "de" && item.de && (
              <p lang="de" className="text-sm italic text-wood-dark">
                {item.de}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
