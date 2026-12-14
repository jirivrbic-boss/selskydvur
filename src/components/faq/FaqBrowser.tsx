"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localize } from "@/lib/localized";
import { faqCategories, type FaqCategory, type FaqDoc } from "@/types/firestore";

/** Hledání bez ohledu na diakritiku a velikost písmen. */
const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function FaqBrowser({ faq }: { faq: FaqDoc[] }) {
  const t = useTranslations("faq");
  const locale = useLocale();
  const [category, setCategory] = useState<FaqCategory | "all">("all");
  const [query, setQuery] = useState("");

  const used = faqCategories.filter((c) => faq.some((f) => f.category === c));
  const found = useMemo(
    () =>
      faq.filter(
        (f) =>
          (category === "all" || f.category === category) &&
          plain(`${localize(f.question, locale)} ${localize(f.answer, locale)}`).includes(plain(query.trim()))
      ),
    [faq, category, query, locale]
  );

  if (faq.length === 0) return <p className="text-lg text-wood-dark">{t("empty")}</p>;

  return (
    <div>
      <label htmlFor="faq-search" className="field-label">{t("search")}</label>
      <input id="faq-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="field-input text-lg" />
      <div className="mt-4 flex flex-wrap gap-2">
        {(["all", ...used] as const).map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className="chip">
            {c === "all" ? t("all") : t(`categories.${c}`)}
          </button>
        ))}
      </div>
      <div className="mt-8" aria-live="polite">
        {found.length === 0 && <p className="text-lg text-wood-dark">{t("noMatch")}</p>}
        {found.map((f) => (
          <details key={f.id} className="answer border-b border-wood-light">
            <summary>{localize(f.question, locale)}</summary>
            <p className="rise-in max-w-[65ch] whitespace-pre-line pb-6 text-lg text-wood-dark">{localize(f.answer, locale)}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
