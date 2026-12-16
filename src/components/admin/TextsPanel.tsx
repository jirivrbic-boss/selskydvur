"use client";

import { useEffect, useMemo, useState } from "react";
import { deleteField, doc, setDoc } from "firebase/firestore";
import { Badge, ListState, PageTitle, SaveBar, Tabs } from "@/components/admin/AdminUi";
import { useAction, useToast } from "@/components/admin/Toast";
import { Link } from "@/i18n/routing";
import { localeNames, locales, type Locale } from "@/i18n/config";
import type { Tree } from "@/i18n/messages";
import { adminPost, refreshWeb } from "@/lib/admin-api";
import { getFirebaseDb } from "@/lib/firebase";
import { textProblem } from "@/lib/text-check";
import { useDocument } from "@/lib/use-firestore";
import type { Localized } from "@/types/firestore";

/** Části webu v pořadí, v jakém je správce hledá, a adresa, kde je text vidět. */
const groups: [string, string, string?][] = [
  ["home", "Úvodní stránka", "/"],
  ["pension", "Penzion", "/penzion"],
  ["restaurant", "Restaurace", "/restaurace"],
  ["reservation", "Rezervace", "/rezervace"],
  ["events", "Kalendář", "/udalosti"],
  ["news", "Aktuality", "/aktuality"],
  ["trips", "Výlety", "/vylety"],
  ["tripItems", "Výlety: jednotlivá místa", "/vylety"],
  ["gallery", "Galerie", "/galerie"],
  ["reviews", "Recenze", "/recenze"],
  ["faq", "Dotazy", "/dotazy"],
  ["contact", "Kontakt", "/kontakt"],
  ["privacy", "Ochrana osobních údajů", "/soukromi"],
  ["notFound", "Chybové stránky"],
  ["mail", "E-maily hostům"],
  ["offer", "Stránka s protinabídkou"],
  ["chat", "Chat"],
  ["nav", "Menu", "/"],
  ["footer", "Patička", "/"],
  ["common", "Společné texty"],
  ["metadata", "Popis ve vyhledávačích"],
];

type Flat = Record<string, string>;
type Overrides = { values?: Flat };

function flatten(tree: Tree, prefix = ""): Flat {
  return Object.entries(tree).reduce<Flat>((all, [key, value]) => {
    if (typeof value === "string") all[prefix + key] = value;
    else Object.assign(all, flatten(value, `${prefix + key}.`));
    return all;
  }, {});
}

const simplify = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\s+/g, " ").toLowerCase();

export function TextsPanel({ defaults }: { defaults: Record<Locale, Tree> }) {
  const [locale, setLocale] = useState<Locale>("cs");
  return (
    <div>
      <PageTitle hint="Najděte stránku nebo hledejte slovo, které na webu vidíte, přepište ho a uložte.">Texty webu</PageTitle>
      <Tabs label="Jazyk" value={locale} onChange={setLocale} options={locales.map((l) => [l, localeNames[l]] as const)} />
      <LocaleTexts key={locale} locale={locale} defaults={defaults} />
    </div>
  );
}

function LocaleTexts({ locale, defaults }: { locale: Locale; defaults: Record<Locale, Tree> }) {
  const flat = useMemo(() => Object.fromEntries(locales.map((l) => [l, flatten(defaults[l])])) as Record<Locale, Flat>, [defaults]);
  const original = flat[locale];
  const { data, state } = useDocument<Overrides>(`texts/${locale}`);
  const [changes, setChanges] = useState<Flat>({});
  const [group, setGroup] = useState("home");
  const [query, setQuery] = useState("");
  const [alsoTranslate, setAlsoTranslate] = useState(true);
  const { run, busy } = useAction();
  const toast = useToast();

  useEffect(() => setQuery(new URLSearchParams(window.location.search).get("hledat") ?? ""), []);

  const current = (key: string) => data?.values?.[key] ?? original[key];
  const search = simplify(query.trim());
  const keys = Object.keys(original).filter((key) => (search ? simplify(current(key)).includes(search) : key.startsWith(`${group}.`)));
  const link = groups.find(([id]) => id === group)?.[2];
  const changedKeys = Object.keys(changes).filter((key) => changes[key] !== current(key));

  function edit(key: string, text: string) {
    setChanges({ ...changes, [key]: text });
  }

  async function write(target: Locale, values: Flat) {
    const entries = Object.entries(values).map(([key, text]) => [key, text === flat[target][key] || !text.trim() ? deleteField() : text]);
    // Prázdná mapa by při sloučení smazala všechny dosavadní úpravy.
    if (entries.length === 0) return;
    await setDoc(doc(getFirebaseDb(), "texts", target), { values: Object.fromEntries(entries) }, { merge: true });
  }

  async function save() {
    const broken = changedKeys.find((key) => changes[key].trim() && textProblem(original[key], changes[key]));
    if (broken) {
      document.getElementById(`text-${broken}`)?.focus();
      return toast(textProblem(original[broken], changes[broken])!, "error");
    }
    const values = Object.fromEntries(changedKeys.map((key) => [key, changes[key].trim()]));
    const saved = await run(async () => {
      await write(locale, values);
      await refreshWeb();
    }, "Texty jsou na webu.");
    if (!saved) return;
    setChanges({});
    const toTranslate = Object.fromEntries(Object.entries(values).filter(([key, text]) => text && text !== original[key]));
    if (locale !== "cs" || !alsoTranslate || Object.keys(toTranslate).length === 0) return;

    await run(async () => {
      const { texts } = await adminPost<{ texts: Record<string, Localized> }>("ai", { task: "translate", texts: toTranslate });
      for (const target of ["en", "de"] as const) {
        const usable = Object.entries(texts).flatMap(([key, text]) => {
          const value = text[target];
          return value && !textProblem(flat[target][key], value) ? [[key, value]] : [];
        });
        await write(target, Object.fromEntries(usable));
      }
      await refreshWeb();
    }, "Texty jsou na webu i v ostatních jazycích.");
  }

  return (
    <ListState state={state}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Stránka</span>
          <select value={group} onChange={(e) => { setGroup(e.target.value); setQuery(""); }} className="field-input">
            {groups.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          <span className="field-label">Hledat na celém webu</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Třeba cyklostezka" className="field-input" />
        </label>
      </div>
      {!search && link && <Link href={link} locale={locale} target="_blank" className="text-link mt-3 inline-block">Otevřít stránku</Link>}
      {!search && group === "mail" && (
        <div className="mt-4 rounded-md bg-ochre-light p-4">
          <p>Údaje ve složených závorkách, třeba {"{summary}"}, doplní web sám. Nechte je v textu.</p>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const result = await adminPost<{ ok: boolean; sent: number; total: number; to: string[] }>("mail-samples");
                if (result.ok) toast(`Ukázky ${result.total} e-mailů odešly na ${result.to.join(" a ")}.`);
                else toast(`Odešlo jen ${result.sent} z ${result.total} e-mailů. Zkontrolujte nastavení pošty (MAIL_PASSWORD).`, "error");
              })
            }
            className="btn-secondary btn-small mt-3"
          >
            Poslat si ukázku všech e-mailů
          </button>
        </div>
      )}

      <ul className="mt-5 space-y-3">
        {keys.slice(0, 150).map((key) => {
          const value = changes[key] ?? current(key);
          const problem = key in changes && value.trim() ? textProblem(original[key], value) : null;
          const isEdited = data?.values?.[key] !== undefined;
          return (
            <li key={key} className={`rounded-md border-2 bg-cream p-3 ${problem ? "border-brick" : changedKeys.includes(key) ? "border-ochre" : "border-transparent"}`}>
              <textarea
                id={`text-${key}`}
                lang={locale}
                aria-label={original[key]}
                value={value}
                maxLength={5000}
                rows={Math.min(16, value.split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 75)), 0))}
                onChange={(e) => edit(key, e.target.value)}
                className="field-sizing-content field-input resize-y"
              />
              {problem && <p role="alert" className="mt-2 font-semibold text-brick">{problem}</p>}
              {(search || isEdited) && (
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  {search && <span className="text-wood-dark">{groups.find(([id]) => key.startsWith(`${id}.`))?.[1]}</span>}
                  {isEdited && <Badge>Upraveno</Badge>}
                  {isEdited && <button type="button" onClick={() => edit(key, original[key])} className="text-link cursor-pointer">Vrátit původní text</button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {keys.length === 0 && <p className="text-wood-dark">Takový text na webu není. Jídla a ceny hledejte v Cenících.</p>}

      <SaveBar show={changedKeys.length > 0} busy={busy} onSave={save} onDiscard={() => setChanges({})}>
        {locale === "cs" && (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={alsoTranslate} onChange={(e) => setAlsoTranslate(e.target.checked)} className="h-5 w-5 accent-brick" />
            Přeložit i do ostatních jazyků
          </label>
        )}
      </SaveBar>
    </ListState>
  );
}
