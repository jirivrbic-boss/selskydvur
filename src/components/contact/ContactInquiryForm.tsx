"use client";

import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { HoneyPot } from "@/components/ui/HoneyPot";
import { PrivacyNote } from "@/components/ui/PrivacyNote";
import { useSend } from "@/lib/use-send";

export function ContactInquiryForm() {
  const t = useTranslations("contact");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { send, status, error } = useSend("/api/contact");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void send({ ...Object.fromEntries(new FormData(e.currentTarget)), locale });
  }

  if (status === "done") {
    return (
      <p role="status" className="rise-in self-start rounded-md bg-forest p-8 font-serif text-2xl font-semibold text-cream">
        {t("formSuccess")}
      </p>
    );
  }

  return (
    <form id="formular" onSubmit={submit} className="relative scroll-mt-28 space-y-5 self-start">
      <h2 className="text-3xl font-semibold">{t("formTitle")}</h2>
      <p className="text-wood-dark">{tCommon("responseTime")}</p>
      <div>
        <label htmlFor="inquiry-name" className="field-label">{t("formName")}</label>
        <input id="inquiry-name" name="name" required minLength={2} maxLength={100} autoComplete="name" className="field-input" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inquiry-email" className="field-label">{t("formEmail")}</label>
          <input id="inquiry-email" name="email" type="email" required maxLength={150} autoComplete="email" className="field-input" />
        </div>
        <div>
          <label htmlFor="inquiry-phone" className="field-label">{t("formPhone")}</label>
          <input id="inquiry-phone" name="phone" type="tel" pattern="[+0-9 \/\(\)\-]{6,30}" autoComplete="tel" className="field-input" />
        </div>
      </div>
      <div>
        <label htmlFor="inquiry-message" className="field-label">{t("formMessage")}</label>
        <textarea id="inquiry-message" name="message" required minLength={3} maxLength={5000} rows={5} className="field-input" />
      </div>
      <HoneyPot />
      <PrivacyNote />
      {error && <p role="alert" className="font-semibold text-brick">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
        {status === "sending" ? tCommon("sending") : t("formSubmit")}
      </button>
    </form>
  );
}
