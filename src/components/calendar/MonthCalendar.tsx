"use client";

import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pad, parseDateKey, pragueNow } from "@/lib/dates";

export interface DayView {
  disabled?: boolean;
  /** Popis stavu pro čtečky a bublinu nad dnem. */
  hint?: string;
  tone?: "free" | "taken" | "range" | "selected" | "muted" | "closed";
  extra?: ReactNode;
}

const tones = {
  free: "bg-paper hover:bg-ochre-light",
  taken: "bg-brick/15 text-brick hover:bg-brick/25",
  range: "bg-ochre-light",
  selected: "bg-wood-deep text-cream",
  muted: "bg-transparent text-wood-dark/50",
  closed: "closed-day text-wood-dark",
};

/** Měsíční mřížka společná pro veřejný kalendář, rezervace i administraci. */
export function MonthCalendar({
  day,
  onSelect,
  initial,
}: {
  day: (key: string) => DayView;
  onSelect: (key: string) => void;
  initial?: string;
}) {
  const t = useTranslations("events");
  const locale = useLocale();
  const today = pragueNow().date;
  const [month, setMonth] = useState((initial || today).slice(0, 7));

  const first = parseDateKey(`${month}-01`);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  // 1. 1. 2024 bylo pondělí
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: "short" })
  );

  function move(by: number) {
    const next = new Date(first.getFullYear(), first.getMonth() + by, 1);
    setMonth(`${next.getFullYear()}-${pad(next.getMonth() + 1)}`);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => move(-1)} aria-label={t("prevMonth")} className="btn-secondary h-11 w-11 p-0 text-xl">
          ‹
        </button>
        <p aria-live="polite" className="font-serif text-2xl font-semibold first-letter:uppercase">
          {first.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </p>
        <button type="button" onClick={() => move(1)} aria-label={t("nextMonth")} className="btn-secondary h-11 w-11 p-0 text-xl">
          ›
        </button>
      </div>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-sm font-semibold text-wood-dark" aria-hidden>
        {weekdays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div key={month} className="rise-in grid grid-cols-7 gap-1">
        {Array.from({ length: offset }, (_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const key = `${month}-${pad(i + 1)}`;
          const { disabled, hint, tone = "free", extra } = day(key);
          const label = parseDateKey(key).toLocaleDateString(locale, { day: "numeric", month: "long" });
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(key)}
              title={hint}
              aria-label={hint ? `${label}, ${hint}` : label}
              aria-pressed={tone === "selected"}
              className={`relative flex h-12 items-center justify-center rounded-md font-medium transition-[background-color,transform] active:scale-95 disabled:cursor-not-allowed sm:h-14 md:text-lg ${
                disabled ? "" : "cursor-pointer"
              } ${tones[tone]} ${key === today ? "ring-2 ring-ochre ring-inset" : ""}`}
            >
              {i + 1}
              {extra}
            </button>
          );
        })}
      </div>
    </div>
  );
}
