"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { postJson } from "@/lib/post";

/** Přihlášení k odběru novinek. Bez zaškrtnutého souhlasu nejde odeslat a odběr začne až po potvrzení z e-mailu. */
export function NewsletterForm({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const t = useTranslations("newsletter");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");
  const dark = tone === "dark";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      await postJson("/api/newsletter", {
        action: "subscribe",
        email: String(form.get("email") ?? ""),
        consent: form.get("consent") === "on",
        consentText: t("consent"),
        locale,
        website: String(form.get("website") ?? ""),
      });
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "done") {
    return <p role="status" className={`rounded-md p-4 font-semibold ${dark ? "bg-cream/10" : "bg-forest/10 text-forest"}`}>{t("sent")}</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="font-serif text-xl font-semibold">{t("title")}</p>
      <p className={dark ? "text-cream/80" : "text-wood-dark"}>{t("text")}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor={`newsletter-${tone}`}>{t("email")}</label>
        <input
          id={`newsletter-${tone}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={t("email")}
          className={`min-w-0 flex-1 rounded-md px-4 py-2.5 ${dark ? "bg-cream text-wood-deep" : "field-input"}`}
        />
        <button type="submit" disabled={status === "sending"} className="btn-primary whitespace-nowrap disabled:opacity-60">
          {status === "sending" ? t("sending") : t("submit")}
        </button>
      </div>
      <label className={`flex items-start gap-3 text-sm ${dark ? "text-cream/85" : ""}`}>
        <input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-olive" />
        <span>{t("consent")}</span>
      </label>
      {/* Past na roboty, člověk pole nevidí. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {status === "failed" && <p role="alert" className={`font-semibold ${dark ? "text-ochre" : "text-brick"}`}>{t("failed")}</p>}
    </form>
  );
}
