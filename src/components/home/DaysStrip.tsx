"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { addDays, parseDateKey, pragueNow } from "@/lib/dates";
import { bookingBlocked, closuresOn, hoursForDate, type Hours } from "@/lib/hours";
import type { CalendarData } from "@/lib/server/public-data";

const DAYS = 14;

/** Příštích čtrnáct dní s daty: hned je vidět, kdy je zavřeno a proč. */
export function DaysStrip({ hours, events, serverDate }: { hours: Hours; events: CalendarData["events"]; serverDate: string }) {
  const t = useTranslations("common");
  const tEvents = useTranslations("events");
  const tHome = useTranslations("home");
  const locale = useLocale();
  // Stránka bývá chvíli v mezipaměti, „dnes“ si proto ověří prohlížeč.
  const [today, setToday] = useState(serverDate);
  useEffect(() => setToday(pragueNow().date), []);

  const days = Array.from({ length: DAYS }, (_, i) => {
    const key = addDays(today, i);
    const date = parseDateKey(key);
    return { key, date, notes: notesFor(key), ...hoursForDate(hours, key) };
  });

  // Co je ten den jinak: zarezervovaná svatba či akce, vypnuté rezervace, zavřený penzion nebo sál.
  function notesFor(key: string) {
    const closed = closuresOn(hours, key).filter((c) => c.area !== "restaurant");
    return [
      ...events
        .filter((e) => e.date === key && (e.kind === "wedding" || e.kind === "private"))
        .map((e) => tEvents("hallTaken", { title: tEvents(`kinds.${e.kind as "wedding" | "private"}`) })),
      ...closed.map((c) => tEvents(`closedArea.${c.area}`)),
      ...(["restaurant", "pension", "events"] as const)
        .filter((a) => bookingBlocked(hours, key, a) && !closed.some((c) => c.area === a))
        .map((a) => tEvents(`blockedArea.${a}`)),
    ];
  }
  const now = days[0];

  return (
    <div>
      <p className="font-serif text-3xl font-semibold text-wood-deep md:text-4xl">
        {now.closed ? t("closedToday") : t("openToday", { open: now.open, close: now.close })}
      </p>
      {now.exception?.note && <p className="mt-1 text-lg text-wood-dark">{now.exception.note}</p>}
      {now.notes.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-lg font-semibold text-brick">
          {now.notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      )}

      <ol className="-mx-5 mt-8 flex snap-x gap-1.5 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] lg:mx-0 lg:grid lg:grid-cols-14 lg:px-0" aria-label={tHome("nextDays")}>
        {days.map((day, i) => (
            <li
              key={day.key}
              className={`flex min-w-[4.6rem] snap-start flex-col items-center rounded-md border px-1 pb-3 pt-2 text-center ${
                i === 0 ? "border-olive bg-olive text-cream" : day.closed ? "border-dashed border-wood-light bg-transparent text-wood-dark" : "border-ochre bg-cream"
              }`}
            >
              <span className="text-sm first-letter:uppercase">{day.date.toLocaleDateString(locale, { weekday: "short" })}</span>
              <span className="font-serif text-3xl font-semibold leading-tight">{day.date.getDate()}.</span>
              <span className={`mt-2 text-sm font-semibold ${day.closed ? "line-through decoration-1" : ""}`}>
                {day.closed ? t("closed") : `${day.open.replace(":00", "")}–${day.close.replace(":00", "")}`}
              </span>
              {day.exception?.note && <span className="mt-0.5 text-xs leading-tight">{day.exception.note}</span>}
              {day.notes.map((note) => (
                <span key={note} className="mt-1 text-xs font-semibold leading-tight">
                  {note}
                </span>
              ))}
            </li>
        ))}
      </ol>
    </div>
  );
}
