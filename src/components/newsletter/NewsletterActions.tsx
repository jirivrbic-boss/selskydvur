"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { postJson } from "@/lib/post";

/**
 * Potvrzení nebo odhlášení odběru z odkazu v e-mailu. Rozhoduje až kliknutí na tlačítko,
 * protože odkazy v e-mailech otevírají i automatické kontroly pošty.
 */
export function NewsletterActions() {
  const t = useTranslations("newsletter");
  const params = useSearchParams();
  const confirm = params.get("potvrdit");
  const leave = params.get("odhlasit");
  const token = confirm ?? leave;
  const [state, setState] = useState<"idle" | "busy" | "done" | "invalid">("idle");

  if (!token) return <NewsletterForm tone="light" />;

  async function run() {
    setState("busy");
    try {
      await postJson("/api/newsletter", { action: confirm ? "confirm" : "unsubscribe", token });
      setState("done");
    } catch {
      setState("invalid");
    }
  }

  return (
    <div className="max-w-xl">
      <h2 className="text-3xl font-semibold">{confirm ? t("confirmTitle") : t("unsubscribeTitle")}</h2>
      {state === "done" ? (
        <p role="status" className="mt-4 rounded-md bg-forest/10 p-4 text-lg font-semibold text-forest">{confirm ? t("confirmed") : t("unsubscribed")}</p>
      ) : state === "invalid" ? (
        <p role="alert" className="mt-4 rounded-md bg-brick/10 p-4 text-lg font-semibold text-brick">{t("invalid")}</p>
      ) : (
        <>
          <p className="mt-3 text-lg">{confirm ? t("confirmText") : t("unsubscribeText")}</p>
          <button type="button" onClick={run} disabled={state === "busy"} className={`${confirm ? "btn-primary" : "btn-secondary"} mt-5 disabled:opacity-60`}>
            {confirm ? t("confirmButton") : t("unsubscribeButton")}
          </button>
        </>
      )}
    </div>
  );
}
