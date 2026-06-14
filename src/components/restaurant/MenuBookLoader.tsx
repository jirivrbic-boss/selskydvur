"use client";

import dynamic from "next/dynamic";

export const MenuBookLoader = dynamic(
  () => import("@/components/restaurant/MenuBook").then((mod) => mod.MenuBook),
  {
    ssr: false,
    loading: () => (
      <div
        className="mx-auto flex items-center justify-center rounded-lg bg-cream shadow-2xl"
        style={{ width: 400, height: 620 }}
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-wood-light border-t-wood-dark" />
      </div>
    ),
  }
);
