"use client";

import dynamic from "next/dynamic";

export const ReservationTabsLoader = dynamic(
  () => import("@/components/forms/ReservationTabs").then((m) => m.ReservationTabs),
  { ssr: false, loading: () => <p className="text-sm text-wood-dark/60">Načítání…</p> }
);
