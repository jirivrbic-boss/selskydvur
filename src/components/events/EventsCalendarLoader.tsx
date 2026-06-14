"use client";

import dynamic from "next/dynamic";

export const EventsCalendarLoader = dynamic(
  () => import("@/components/events/EventsCalendar").then((m) => m.EventsCalendar),
  { ssr: false, loading: () => <p className="text-sm text-wood-dark/60">Načítání kalendáře…</p> }
);
