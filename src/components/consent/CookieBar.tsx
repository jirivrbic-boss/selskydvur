"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { setConsent, useConsent } from "@/lib/consent";

/** Lišta cookies. Dokud návštěvník nevybere, mapa od Googlu se nenačte. */
export function CookieBar() {
  const t = useTranslations("cookies");
  const consent = useConsent();
  if (consent !== null) return null;

  return (
    <section
      aria-label={t("settings")}
      className="fixed inset-x-0 bottom-0 z-[70] border-t-4 border-olive bg-cream px-5 py-4 text-wood-deep shadow-[0_-8px_30px_rgba(46,28,20,0.18)]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center">
        <p className="flex-1">
          {t("text")}{" "}
          <Link href="/soukromi" className="text-link whitespace-nowrap">{t("more")}</Link>
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setConsent("necessary")} className="btn-secondary">{t("necessary")}</button>
          <button type="button" onClick={() => setConsent("all")} className="btn-primary">{t("accept")}</button>
        </div>
      </div>
    </section>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  const t = useTranslations("cookies");
  return (
    <button type="button" onClick={() => setConsent(null)} className={`cursor-pointer ${className ?? ""}`}>
      {t("settings")}
    </button>
  );
}
