"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatDay } from "@/lib/dates";
import { localize } from "@/lib/localized";
import type { NewsDoc } from "@/types/firestore";

/** `news` přichází seřazené od nejnovějších. */
export function NewsList({ news }: { news: NewsDoc[] }) {
  const t = useTranslations("news");
  const locale = useLocale();
  const [oldestFirst, setOldestFirst] = useState(false);

  if (news.length === 0) return <p className="text-lg text-wood-dark">{t("empty")}</p>;
  const sorted = oldestFirst ? [...news].reverse() : news;

  return (
    <div className="max-w-3xl">
      <div role="group" aria-label={t("sort")} className="mb-8 flex flex-wrap gap-2">
        <button type="button" onClick={() => setOldestFirst(false)} aria-pressed={!oldestFirst} className="chip">
          {t("newest")}
        </button>
        <button type="button" onClick={() => setOldestFirst(true)} aria-pressed={oldestFirst} className="chip">
          {t("oldest")}
        </button>
      </div>
      <div key={String(oldestFirst)} className="rise-in">
        {sorted.map((item) => (
          <article key={item.id} id={item.id} className="scroll-mt-28 border-t-4 border-ochre pb-10 pt-5 target:border-brick">
            <time dateTime={item.date} className="text-wood-dark">
              {formatDay(item.date, locale)}
            </time>
            <h2 className="mt-1 text-3xl font-semibold">{localize(item.title, locale)}</h2>
            <p className="mt-3 max-w-[65ch] whitespace-pre-line text-lg">{localize(item.body, locale)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
