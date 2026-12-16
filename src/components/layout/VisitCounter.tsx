"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Pošle serveru jen „někdo otevřel tuto stránku“. Bez cookies a bez ukládání čehokoliv v prohlížeči. */
export function VisitCounter() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const entry = first.current;
    first.current = false;
    if (navigator.webdriver || location.search.includes("upravy=")) return;
    if (["localhost", "127.0.0.1"].includes(location.hostname)) return;
    const referrer = entry ? document.referrer : location.origin;
    const body = JSON.stringify({ path: pathname, referrer, entry });
    if (!navigator.sendBeacon?.("/api/visit", new Blob([body], { type: "application/json" }))) {
      fetch("/api/visit", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    }
  }, [pathname]);

  return null;
}
