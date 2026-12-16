"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const FLAG = "upravy-textu";
// Editor i Firebase se načtou jen správci, který úpravy zapnul. Běžný host nestáhne nic navíc.
const LiveTextEditor = dynamic(() => import("@/components/admin/LiveTextEditor"), { ssr: false });

/** Zapne úpravu textů, když správce přišel z administrace (?upravy=1). Vydrží i při procházení webu. */
export function LiveEditGate() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("upravy") === "1") {
      sessionStorage.setItem(FLAG, "1");
      url.searchParams.delete("upravy");
      window.history.replaceState(window.history.state, "", url);
    }
    setOn(sessionStorage.getItem(FLAG) === "1");
  }, []);
  return on ? <LiveTextEditor /> : null;
}
