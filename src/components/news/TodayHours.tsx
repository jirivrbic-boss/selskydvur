"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { pragueNow } from "@/lib/dates";
import { hoursForDate, type Hours } from "@/lib/hours";

/** Stránka může být chvíli v mezipaměti, proto si „dnes“ po načtení ověří prohlížeč. */
export function TodayHours({ hours, serverDate }: { hours: Hours; serverDate: string }) {
  const t = useTranslations("common");
  const [date, setDate] = useState(serverDate);
  useEffect(() => setDate(pragueNow().date), []);

  const day = hoursForDate(hours, date);
  return (
    <div>
      <p className="font-serif text-3xl font-semibold md:text-4xl">
        {day.closed ? t("closedToday") : t("openToday", { open: day.open, close: day.close })}
      </p>
      {day.exception?.note && <p className="mt-2 text-lg">{day.exception.note}</p>}
    </div>
  );
}
