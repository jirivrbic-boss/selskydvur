"use client";

import { useId, useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { trips, tripCities, tripTypes, getMapsUrl } from "@/lib/trips-data";

export function TripsFilter() {
  const t = useTranslations("trips");
  const tItems = useTranslations("tripItems");
  const locale = useLocale();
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
        <button type="button" onClick={resetFilters} className="btn-secondary px-4 py-2">
          {t("reset")}
        </button>
      </div>

      <p className="mb-8 text-wood-dark" role="status">
        {t("results", { count: filtered.length })}
      </p>

      <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((trip) => (
          <article key={trip.id} className="flex flex-col border-t-4 border-ochre pt-4">
            <h3 className="text-xl font-semibold leading-snug">{tItems.raw(`${trip.id}.name`)}</h3>
            <p className="mt-1.5 text-sm font-semibold text-forest">
              {trip.city}, {t(`types.${trip.type}`).toLocaleLowerCase(locale)}
            </p>
            <p className="mb-4 mt-3 flex-1 text-wood-dark">{tItems.raw(`${trip.id}.description`)}</p>
            <a href={getMapsUrl(trip.mapsQuery)} target="_blank" rel="noopener noreferrer" className="text-link self-start">
              {t("openMaps")}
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
  const id = useId();
  return (
    <div className="min-w-[180px]">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field-input">
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
