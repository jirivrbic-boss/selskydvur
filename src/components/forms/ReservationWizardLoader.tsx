"use client";

import dynamic from "next/dynamic";

/** Průvodce čte předvolbu z adresy a dnešní den, proto se kreslí až v prohlížeči. */
export const ReservationWizardLoader = dynamic(
  () => import("@/components/forms/ReservationWizard").then((m) => m.ReservationWizard),
  { ssr: false, loading: () => <div className="h-96 animate-pulse rounded-md bg-paper" /> }
);
