"use client";

import dynamic from "next/dynamic";

export const EventsCalendarLoader = dynamic(
  () => import("@/components/events/EventsCalendar").then((m) => m.EventsCalendar),
  { ssr: false, loading: () => <div className="h-96 animate-pulse rounded-md bg-paper" /> }
);
