"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";

/** Počet s velkými tlačítky pro palec, číslo jde i napsat. */
export function Stepper({ label, value, min, max, step = 1, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const t = useTranslations("reservation");
  const id = useId();
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n) || min));

  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="inline-flex items-center rounded-md border border-wood/50">
        <button type="button" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label={`${t("less")}: ${label}`} className="h-12 w-12 cursor-pointer text-2xl transition-transform active:scale-90 disabled:opacity-30">
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="no-spin h-12 w-14 bg-transparent text-center font-serif text-xl font-semibold focus:outline-none"
        />
        <button type="button" onClick={() => onChange(clamp(value + step))} disabled={value >= max} aria-label={`${t("more")}: ${label}`} className="h-12 w-12 cursor-pointer text-2xl transition-transform active:scale-90 disabled:opacity-30">
          +
        </button>
      </div>
    </div>
  );
}
