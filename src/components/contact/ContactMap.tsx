"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { GOOGLE_MAPS_EMBED_URL, GOOGLE_MAPS_URL } from "@/lib/maps";
import { useConsent } from "@/lib/consent";

type Props = {
  title: string;
  openLabel: string;
};

/** Mapa od Googlu. Bez souhlasu s cookies se nenačte, místo ní je tlačítko. */
export function ContactMap({ title, openLabel }: Props) {
  const t = useTranslations("cookies");
  const consent = useConsent();
  const [once, setOnce] = useState(false);
  const allowed = consent === "all" || once;

  return (
    <div className="overflow-hidden rounded-md bg-paper">
      {allowed ? (
        <iframe
          title={title}
          src={GOOGLE_MAPS_EMBED_URL}
          className="h-80 w-full border-0 md:h-[26rem]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="flex h-80 flex-col items-center justify-center gap-4 bg-paper-dark px-6 text-center md:h-[26rem]">
          <p className="max-w-sm">{t("mapBlocked")}</p>
          <button type="button" onClick={() => setOnce(true)} className="btn-secondary">{t("mapLoad")}</button>
        </div>
      )}
      <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="text-link block px-4 py-3">
        {openLabel}
      </a>
    </div>
  );
}
