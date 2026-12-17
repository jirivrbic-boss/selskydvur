"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { formatLongDay, pragueNow } from "@/lib/dates";
import { areas, bookingBlocked, closuresOn } from "@/lib/hours";
import { localize } from "@/lib/localized";
import { freeRooms } from "@/lib/occupancy";
import { useCalendarData } from "@/lib/use-calendar-data";
import type { EventDoc } from "@/types/firestore";

/** Proužek pod dnem: čím plnější, tím méně volných pokojů. */
export function OccupancyBar({ share }: { share: number }) {
  if (share <= 0) return null;
  return (
    <span aria-hidden className="absolute inset-x-1.5 bottom-1 h-1.5 overflow-hidden rounded-full bg-wood-light/50">
      <span className="block h-full rounded-full bg-forest" style={{ width: `${Math.min(100, share * 100)}%` }} />
    </span>
  );
}

export function EventsCalendar() {
  const t = useTranslations("events");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const today = pragueNow().date;
  const [selected, setSelected] = useState(today);
  const { data, failed } = useCalendarData();

  if (failed) return <p role="alert" className="text-lg font-semibold text-brick">{t("loadError")}</p>;
  if (!data) return <p role="status" className="text-wood-dark">{tCommon("loading")}</p>;

  const { events, stays, rooms, hours } = data;
  const total = rooms.reduce((sum, r) => sum + r.count, 0);
  const free = (key: string) => rooms.reduce((sum, r) => sum + freeRooms(r, stays, key), 0);
  const title = (e: EventDoc) => (e.kind === "wedding" || e.kind === "private" ? t(`kinds.${e.kind}`) : e.title);
  const dayEvents = events.filter((e) => e.date === selected);
  const blocker = dayEvents.find((e) => e.blocks);
  const blockers = dayEvents.filter((e) => e.blocks);
  const hallBlocked = Boolean(blocker) || bookingBlocked(hours, selected, "events");
  const past = selected < today;
  const closures = closuresOn(hours, selected);
  const closed = (area: (typeof areas)[number]) => closures.some((c) => c.area === area);
  // Běžné pondělní zavření restaurace kalendář nebarví, jen mimořádné dny.
  const specialClosure = (key: string) => closuresOn(hours, key).filter((c) => c.special);
  // Dny, kdy je otevřeno, ale stůl nebo pokoj se rezervovat nedá (svatby řeší „Obsazeno“).
  const noBooking = (key: string) =>
    (["restaurant", "pension"] as const).filter((a) => bookingBlocked(hours, key, a) && !closuresOn(hours, key).some((c) => c.area === a));
  const selectedNoBooking = noBooking(selected);
  const eventsBlocked = bookingBlocked(hours, selected, "events") && !closuresOn(hours, selected).some((c) => c.area === "events");

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div>
        <MonthCalendar
          onSelect={setSelected}
          day={(key) => {
            const list = events.filter((e) => e.date === key);
            const shut = key >= today ? specialClosure(key) : [];
            const booked = key >= today && bookingBlocked(hours, key, "events");
            const blocked = key >= today ? noBooking(key) : [];
            return {
              tone:
                key === selected ? "selected" : key < today ? "muted" : list.length || booked ? "taken" : shut.length || blocked.length ? "closed" : "free",
              hint:
                [
                  ...shut.map((c) => t(`closedArea.${c.area}`)),
                  ...blocked.map((a) => t(`blockedArea.${a}`)),
                  ...list.map(title),
                  ...(booked ? [t("blockedArea.events")] : []),
                ].join(", ") || undefined,
              extra: key >= today && <OccupancyBar share={1 - free(key) / Math.max(1, total)} />,
            };
          }}
        />
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-wood-dark">
          <li className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-paper ring-1 ring-wood-light" /> {t("legendFree")}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-brick/25" /> {t("legendEvent")}
          </li>
          <li className="flex items-center gap-2">
            <span className="closed-day h-4 w-4 rounded ring-1 ring-wood-light" /> {t("legendClosed")}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded-full bg-forest" /> {t("legendRooms")}
          </li>
        </ul>
      </div>

      <section key={selected} aria-live="polite" className="rise-in self-start">
        <h2 className="text-3xl font-semibold first-letter:uppercase">{formatLongDay(selected, locale)}</h2>

        {past ? (
          <p className="mt-4 text-lg text-wood-dark">{t("past")}</p>
        ) : (
          <>
            {closures.length > 0 && (
              <div className="closed-day mt-5 rounded-md p-4 text-lg">
                <p className="font-semibold">{closures.length === areas.length ? t("closedAll") : t("closedTitle")}</p>
                {closures.length < areas.length && (
                  <ul>
                    {closures.map((c) => <li key={c.area}>{t(`closedArea.${c.area}`)}{c.note && `, ${c.note}`}</li>)}
                  </ul>
                )}
                {closures.length === areas.length && closures[0].note && <p>{closures[0].note}</p>}
              </div>
            )}
            {selectedNoBooking.length > 0 && (
              <div className="closed-day mt-5 rounded-md p-4 text-lg">
                <ul className="font-semibold">
                  {selectedNoBooking.map((a) => <li key={a}>{t(`blockedArea.${a}`)}</li>)}
                </ul>
              </div>
            )}
            {!closed("events") && (
              <div className={`mt-5 rounded-md p-4 text-lg font-semibold ${hallBlocked ? "bg-brick/10 text-brick" : "bg-forest/10 text-forest"}`}>
                {hallBlocked ? (
                  <ul>
                    {blockers.map((e) => <li key={e.id}>{t("hallTaken", { title: title(e) })}</li>)}
                    {eventsBlocked && <li>{t("blockedArea.events")}</li>}
                  </ul>
                ) : (
                  t("hallFree")
                )}
              </div>
            )}
            {!closed("pension") && (
              <ul className="mt-4 space-y-1 text-lg">
                {rooms.map((room) => (
                  <li key={room.id}>
                    {t("roomsFree", { name: localize(room.name, locale), free: freeRooms(room, stays, selected), count: room.count })}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {!hallBlocked && !closed("events") && (
                <Link href={`/rezervace?typ=svatba&datum=${selected}`} className="btn-primary">
                  {t("requestWedding")}
                </Link>
              )}
              {!closed("pension") && !selectedNoBooking.includes("pension") && (
                <Link href={`/rezervace?typ=pokoj&datum=${selected}`} className="btn-secondary">
                  {t("requestRoom")}
                </Link>
              )}
            </div>
          </>
        )}

        {dayEvents
          .filter((e) => e.kind !== "wedding" && e.kind !== "private")
          .map((e) => (
            <article key={e.id} className="mt-8 border-t-4 border-ochre pt-4">
              <h3 className="text-2xl font-semibold">{e.title}</h3>
              {e.description && <p className="mt-2 whitespace-pre-line text-wood-dark">{e.description}</p>}
            </article>
          ))}
      </section>
    </div>
  );
}
