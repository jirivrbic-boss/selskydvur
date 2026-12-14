"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { contact } from "@/lib/contact";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("notFound");
  useEffect(() => console.error(error), [error]);
  return (
    <section role="alert" className="mx-auto max-w-7xl px-5 py-24">
      <h1 className="section-title">{t("errorTitle")}</h1>
      <p className="mt-4 text-xl">{t("errorText", { phone: contact.phone })}</p>
      <button type="button" onClick={reset} className="btn-primary mt-8">{t("retry")}</button>
    </section>
  );
}
