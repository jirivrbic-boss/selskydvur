"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { contact } from "@/lib/contact";
import { postJson, SendError } from "@/lib/post";

/** Stav odesílání veřejného formuláře včetně srozumitelné chyby s telefonem. */
export function useSend(url: string) {
  const t = useTranslations("common");
  const tReservation = useTranslations("reservation");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function send(body: unknown) {
    setStatus("sending");
    setError("");
    try {
      await postJson(url, body);
      setStatus("done");
      return true;
    } catch (cause) {
      const code = cause instanceof SendError ? cause.message : "";
      setError(
        code === "too-many-requests"
          ? t("tooMany", { phone: contact.phone })
          : code === "date-taken"
            ? tReservation("dayTaken")
            : code === "closed"
              ? tReservation("closedDay")
              : t("sendFailed", { phone: contact.phone })
      );
      setStatus("idle");
      return false;
    }
  }

  return { send, status, error, reset: () => setStatus("idle") };
}
