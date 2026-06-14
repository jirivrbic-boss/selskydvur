"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";

export function ContactInquiryForm() {
  const t = useTranslations("contact");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const fd = new FormData(e.currentTarget);
    try {
      await addDoc(collection(getFirebaseDb(), "inquiries"), {
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone") || "",
        message: fd.get("message"),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      e.currentTarget.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="paper-card space-y-4">
      <h3 className="text-center font-serif text-xl text-wood-deep">{t("formTitle")}</h3>
      <input name="name" required placeholder={t("formName")} className="field-input" />
      <input name="email" type="email" required placeholder={t("formEmail")} className="field-input" />
      <input name="phone" type="tel" placeholder={t("formPhone")} className="field-input" />
      <textarea name="message" required rows={5} placeholder={t("formMessage")} className="field-input" />
      <div className="flex flex-col items-center gap-3 pt-1">
        <button type="submit" disabled={status === "loading"} className="btn-primary w-full sm:w-auto disabled:opacity-60">
          {status === "loading" ? "…" : t("formSubmit")}
        </button>
        {status === "success" && <p className="text-center text-sm text-forest">{t("formSuccess")}</p>}
        {status === "error" && <p className="text-center text-sm text-brick">{t("formError")}</p>}
      </div>
    </form>
  );
}
