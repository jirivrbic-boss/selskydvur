"use client";

import dynamic from "next/dynamic";

export const MenuBookLoader = dynamic(
  () => import("@/components/restaurant/MenuBook").then((mod) => mod.MenuBook),
  { ssr: false, loading: () => <div className="min-h-[640px]" /> }
);
