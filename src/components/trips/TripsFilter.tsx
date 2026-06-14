"use client";

import { useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { trips, tripCities, tripTypes, getMapsUrl } from "@/lib/trips-data";
import type { Locale } from "@/i18n/config";

export function TripsFilter() {
  const t = useTranslations("trips");
  const locale = useLocale() as Locale;
  const [city, setCity] = useState<string>("all");
  const [type, setType] = useState<string>("all");

  const filtered = useMemo(
    () =>
      trips.filter((trip) => {
        if (city !== "all" && trip.city !== city) return false;
        if (type !== "all" && trip.type !== type) return false;
        return true;
      }),
    [city, type]
  );

  function resetFilters() {
    setCity("all");
    setType("all");
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <FilterSelect
          label={t("filterCity")}
          value={city}
          onChange={setCity}
          options={[
            { value: "all", label: t("allCities") },
            ...tripCities.map((c) => ({ value: c, label: c })),
          ]}
        />
        <FilterSelect
          label={t("filterType")}
          value={type}
          onChange={setType}
          options={[
            { value: "all", label: t("allTypes") },
            ...tripTypes.map((tp) => ({ value: tp, label: t(`types.${tp}`) })),
          ]}
        />
        <button type="button" onClick={resetFilters} className="btn-secondary px-4 py-2 text-sm">
          {t("reset")}
        </button>
      </div>

      <p className="mb-6 text-sm text-wood-dark/70">
        {t("results", { count: filtered.length })}
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((trip) => (
          <article key={trip.id} className="paper-card flex flex-col">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="rounded-full bg-wood-light/30 px-3 py-1 text-xs font-medium text-wood-dark">
                {trip.city}
              </span>
              <span className="text-xs uppercase tracking-wide text-brick">
                {t(`types.${trip.type}`)}
              </span>
            </div>
            <h3 className="mb-2 font-serif text-lg text-wood-deep">
              {trip.name[locale] ?? trip.name.cs}
            </h3>
            <p className="mb-4 flex-1 text-sm text-wood-dark/80">
              {trip.description[locale] ?? trip.description.cs}
            </p>
            <a
              href={getMapsUrl(trip.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-brick underline decoration-brick/30 hover:text-wood-dark"
            >
              {t("openMaps")} →
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="min-w-[180px]">
      <label className="mb-1 block text-sm font-medium text-wood-dark">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field-input">
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
