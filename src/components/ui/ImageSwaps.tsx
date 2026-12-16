"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type Map = Record<string, string>;

const Context = createContext<{ swaps: Map; preview: Map; setPreview: (preview: Map) => void }>({
  swaps: {},
  preview: {},
  setPreview: () => {},
});

/** Obrázky vyměněné v administraci. Náhled z Opravy stránek má přednost, dokud se neuloží. */
export function ImageSwapProvider({ swaps, children }: { swaps: Map; children: ReactNode }) {
  const [preview, setPreview] = useState<Map>({});
  const value = useMemo(() => ({ swaps, preview, setPreview }), [swaps, preview]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useImageSwaps = () => useContext(Context);

export function useSwappedSrc(src: string) {
  const { swaps, preview } = useContext(Context);
  return preview[src] ?? swaps[src] ?? src;
}
