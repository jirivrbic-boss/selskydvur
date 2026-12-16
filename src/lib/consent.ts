"use client";

import { useSyncExternalStore } from "react";

/** Volba v liště cookies: "all" povolí i mapu od Googlu, "necessary" jen to, bez čeho web nefunguje. */
export type Consent = "all" | "necessary";

const KEY = "cookie-consent";
const EVENT = "cookie-consent-change";

function read(): Consent | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "all" || value === "necessary" ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent | null) {
  try {
    if (value) localStorage.setItem(KEY, value);
    else localStorage.removeItem(KEY);
  } catch {
    // Prohlížeč bez úložiště: volba platí jen do zavření stránky.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** undefined = ještě nevíme (vykreslení na serveru), null = návštěvník zatím nevybral. */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}

/** Otevře lištu znovu, aby šla volba změnit. */
export const reopenConsent = () => setConsent(null);
