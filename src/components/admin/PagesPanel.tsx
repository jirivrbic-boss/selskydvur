"use client";

import { useState } from "react";
import { PageTitle, Tabs } from "@/components/admin/AdminUi";
import { localeNames, locales, type Locale } from "@/i18n/config";

/** Stránky webu v pořadí, v jakém jsou v menu. */
const pages: [string, string, string][] = [
  ["/", "Úvodní stránka", "Kreslený statek, otevírací doba, jídelní lístek, recenze"],
  ["/aktuality", "Aktuality", "Nadpis a úvod stránky, samotné zprávy se píší v Aktualitách"],
  ["/penzion", "Penzion", "Pokoje, vybavení, příjezd a odjezd"],
  ["/restaurace", "Restaurace", "Úvod, otevírací doba, jídelní lístek"],
  ["/vylety", "Výlety", "Tipy na výlety do okolí"],
  ["/udalosti", "Kalendář", "Volné dny pro svatby a akce, obsazenost pokojů"],
  ["/galerie", "Galerie", "Nadpisy a popisky fotek"],
  ["/recenze", "Recenze", "Úvod stránky s hodnocením"],
  ["/dotazy", "Dotazy", "Nadpis a formulář, odpovědi se píší ve Veřejných dotazech"],
  ["/kontakt", "Kontakt", "Adresa, cesta k nám, formulář"],
  ["/rezervace", "Rezervace", "Průvodce rezervací stolu, pokoje a svatby"],
  ["/soukromi", "Ochrana osobních údajů", "Celý text zásad"],
];

export function PagesPanel() {
  const [locale, setLocale] = useState<Locale>("cs");
  return (
    <div>
      <PageTitle hint="Vyberte stránku. Otevře se web. Kliknete na text a přepíšete ho, nebo na fotku a vyberete jinou. Změnu vidíte hned, vpravo nahoře ji uložíte. Nové fotky patří na GitHub do složky public/Fotky/Nove.">
        Oprava stránek
      </PageTitle>
      <Tabs label="Jazyk" value={locale} onChange={setLocale} options={locales.map((l) => [l, localeNames[l]] as const)} />
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {pages.map(([path, name, hint]) => (
          <li key={path}>
            {/* Obyčejný odkaz: stránka se musí načíst celá, aby se zapnul editor. */}
            <a href={`/${locale}${path === "/" ? "" : path}?upravy=1`} className="paper-card block h-full p-5 transition-colors hover:bg-ochre-light">
              <span className="font-serif text-2xl font-semibold">{name}</span>
              <span className="mt-1 block text-wood-dark">{hint}</span>
              <span className="text-link mt-3 inline-block">Upravit texty</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-wood-dark">
        Upravit jde text, který je na stránce stejný pro všechny návštěvníky. Jídla a ceny měníte v Cenících, zprávy v Aktualitách
        a texty s údaji doplňovanými webem (třeba telefon v textu) v části Texty webu.
      </p>
    </div>
  );
}
