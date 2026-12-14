"use client";

import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { HoneyPot } from "@/components/ui/HoneyPot";
import { PrivacyNote } from "@/components/ui/PrivacyNote";
import { useSend } from "@/lib/use-send";
import { faqCategories } from "@/types/firestore";

export function AskForm() {
  const t = useTranslations("faq");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { send, status, error } = useSend("/api/questions");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void send({ ...Object.fromEntries(new FormData(e.currentTarget)), locale });
  }

  return (
    <section className="self-start rounded-md bg-ochre-light p-6 md:p-8">
      <h2 className="text-3xl font-semibold">{t("askTitle")}</h2>
      {status === "done" ? (
        <div role="status" className="rise-in mt-4 text-lg">
          <p className="font-semibold text-forest">{t("success")}</p>
          <p className="mt-1">{tCommon("responseTime")}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="relative mt-4 space-y-5">
          <p>{t("askText")}</p>
          <div>
            <label htmlFor="ask-question" className="field-label">{t("question")}</label>
            <textarea id="ask-question" name="question" required minLength={8} maxLength={600} rows={4} className="field-input" />
          </div>
          <div>
            <label htmlFor="ask-category" className="field-label">{t("category")}</label>
            <select id="ask-category" name="category" className="field-input">
              {faqCategories.map((c) => (
                <option key={c} value={c}>{t(`categories.${c}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ask-email" className="field-label">{t("email")}</label>
            <input id="ask-email" name="email" type="email" maxLength={150} autoComplete="email" className="field-input" />
          </div>
          <HoneyPot />
          <PrivacyNote />
          {error && <p role="alert" className="font-semibold text-brick">{error}</p>}
          <button type="submit" disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60">
            {status === "sending" ? tCommon("sending") : t("submit")}
          </button>
        </form>
      )}
    </section>
  );
}
