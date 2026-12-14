"use client";

import { Field } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { adminPost } from "@/lib/admin-api";
import { localeNames, type Locale } from "@/i18n/config";
import type { Localized } from "@/types/firestore";

type Values<K extends string> = Record<K, Localized>;
const foreign: Locale[] = ["en", "de", "uk"];

/** Česká pole nahoře, překlady pod rozklikem. Bez překladu web ukáže češtinu. */
export function LocalizedFields<K extends string>({ fields, value, onChange }: {
  fields: { key: K; label: string; rows?: number; required?: boolean }[];
  value: Values<K>;
  onChange: (value: Values<K>) => void;
}) {
  const { run, busy } = useAction();
  const set = (key: K, locale: Locale, text: string) => onChange({ ...value, [key]: { ...value[key], [locale]: text } });

  const input = ({ key, label, rows, required }: (typeof fields)[number], locale: Locale) => {
    const props = {
      value: value[key][locale] ?? "",
      lang: locale,
      maxLength: 3000,
      required: required && locale === "cs",
      onChange: (e: { target: { value: string } }) => set(key, locale, e.target.value),
      className: "field-input",
    };
    return <Field key={key + locale} label={label}>{rows ? <textarea rows={rows} {...props} /> : <input {...props} />}</Field>;
  };

  function translate() {
    const texts = Object.fromEntries(fields.filter((f) => value[f.key].cs.trim()).map((f) => [f.key, value[f.key].cs]));
    if (Object.keys(texts).length === 0) return;
    void run(async () => {
      const result = await adminPost<{ texts: Partial<Values<K>> }>("ai", { task: "translate", texts });
      onChange({ ...value, ...result.texts });
    }, "Překlady jsou připravené, zkontrolujte je a uložte.");
  }

  return (
    <div className="space-y-4">
      {fields.map((f) => input(f, "cs"))}
      <details className="rounded-md bg-paper p-4">
        <summary className="cursor-pointer font-semibold">Překlady pro cizince</summary>
        <button type="button" disabled={busy} onClick={translate} className="btn-secondary btn-small mt-3 disabled:opacity-50">
          {busy ? "Překládám…" : "Přeložit z češtiny pomocí AI"}
        </button>
        {foreign.map((locale) => (
          <fieldset key={locale} className="mt-4 space-y-3 border-t border-wood-light pt-3">
            <legend className="sr-only">{localeNames[locale]}</legend>
            <p aria-hidden className="font-serif text-lg font-semibold">{localeNames[locale]}</p>
            {fields.map((f) => input(f, locale))}
          </fieldset>
        ))}
      </details>
    </div>
  );
}

/** Prázdné překlady se neukládají, web pak použije češtinu. */
export const cleanLocalized = (value: Localized) =>
  Object.fromEntries(Object.entries(value).filter(([locale, text]) => locale === "cs" || text?.trim())) as Localized;
