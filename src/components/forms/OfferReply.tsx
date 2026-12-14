"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { contact } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { postJson, SendError } from "@/lib/post";
import type { ReservationStatus } from "@/types/firestore";

interface Terms {
  date?: string;
  time?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
  roomName?: string;
}
type Offer = { status: ReservationStatus; original: Terms; offered: Terms };

/** Host přijímá nebo odmítá protinabídku z odkazu v e-mailu. */
export function OfferReply() {
  const t = useTranslations("offer");
  const tCommon = useTranslations("common");
  const [key, setKey] = useState<{ id: string; token: string } | null>(null);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "sending" | "accepted" | "declined" | "notFound" | "taken" | "failed">("loading");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") ?? "";
    const token = params.get("t") ?? "";
    setKey({ id, token });
    fetch(`/api/offer?${new URLSearchParams({ id, t: token })}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: Offer) => {
        setOffer(data);
        setState(data.status === "offered" ? "ready" : data.status === "confirmed" ? "accepted" : "notFound");
      })
      .catch(() => setState("notFound"));
  }, []);

  async function reply(accept: boolean) {
    setState("sending");
    try {
      await postJson("/api/offer", { ...key, accept });
      setState(accept ? "accepted" : "declined");
    } catch (error) {
      setState(error instanceof SendError && error.message === "date-taken" ? "taken" : "failed");
    }
  }

  const phone = { phone: contact.phone };
  if (state === "loading") return <p role="status">{tCommon("loading")}</p>;
  if (state === "accepted") return <p role="status" className="max-w-[40ch] text-2xl font-semibold text-forest">{t("accepted")}</p>;
  if (state === "declined") return <p role="status" className="max-w-[40ch] text-2xl font-semibold">{t("declined")}</p>;
  if (state === "notFound" || state === "taken") return <p role="alert" className="max-w-[40ch] text-2xl font-semibold text-brick">{t(state, phone)}</p>;

  return (
    <div>
      <div className="grid gap-5 md:grid-cols-2">
        <TermsCard title={t("original")} terms={offer!.original} muted />
        <TermsCard title={t("offered")} terms={offer!.offered} />
      </div>
      {state === "failed" && <p role="alert" className="mt-6 font-semibold text-brick">{tCommon("sendFailed", phone)}</p>}
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" disabled={state === "sending"} onClick={() => reply(true)} className="btn-primary disabled:opacity-60">{t("accept")}</button>
        <button type="button" disabled={state === "sending"} onClick={() => reply(false)} className="btn-secondary disabled:opacity-60">{t("decline")}</button>
      </div>
    </div>
  );
}

function TermsCard({ title, terms, muted }: { title: string; terms: Terms; muted?: boolean }) {
  const t = useTranslations("reservation");
  const locale = useLocale();
  const rows: [string, string | number | undefined][] = [
    [t("date"), terms.date && [formatDay(terms.date, locale), terms.time].filter(Boolean).join(" ")],
    [t("checkIn"), terms.checkIn && formatDay(terms.checkIn, locale)],
    [t("checkOut"), terms.checkOut && formatDay(terms.checkOut, locale)],
    [t("roomType"), terms.roomName && `${terms.rooms ?? 1}× ${terms.roomName}`],
    [t("guests"), terms.guests],
  ];
  return (
    <section className={`rounded-md p-6 ${muted ? "bg-paper text-wood-dark" : "bg-ochre-light"}`}>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <dl className="mt-4 space-y-2">
        {rows.map(([label, value]) => value && (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
