"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { postJson } from "@/lib/post";

/** Odhlášení novinek zadáním e-mailu. Odkaz sem je v patičce každého e-mailu. */
export function UnsubscribeForm() {
  const t = useTranslations("newsletter");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("busy");
    try {
      await postJson("/api/newsletter", { action: "unsubscribeEmail", email: email.trim() });
      setState("done");
    } catch {
      setState("failed");
    }
  }

  if (state === "done") {
    return <p role="status" className="rounded-md bg-forest/10 p-4 text-lg font-semibold text-forest">{t("leaveDone", { email: email.trim() })}</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-lg">{t("leaveText")}</p>
      <label className="block">
        <span className="field-label">{t("email")}</span>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field-input" />
      </label>
      <button type="submit" disabled={state === "busy"} className="btn-primary disabled:opacity-60">{t("leaveButton")}</button>
      {state === "failed" && <p role="alert" className="font-semibold text-brick">{t("leaveFailed")}</p>}
    </form>
  );
}
