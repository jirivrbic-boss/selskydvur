"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Field, Modal } from "@/components/admin/AdminUi";
import { MailEditor, type MailText } from "@/components/admin/MailEditor";
import { MailPreviewButton } from "@/components/admin/MailPreview";
import { emptyTerms, pickTerms, TermsForm } from "@/components/admin/TermsForm";
import { useAction } from "@/components/admin/Toast";
import type { useAvailability } from "@/components/admin/useAvailability";
import { adminPost } from "@/lib/admin-api";
import { typeNames } from "@/lib/reservation-groups";
import { localeNames, type Locale } from "@/i18n/config";
import type { ReservationDoc, ReservationTerms, ReservationType } from "@/types/firestore";

export type DialogKind = "confirm" | "offer" | "cancel" | "edit" | "message";
type Availability = ReturnType<typeof useAvailability>;

const texts = {
  confirm: { title: "Schválit rezervaci", compose: "confirmed", send: "Schválit a poslat e-mail", silent: "Schválit bez e-mailu", done: "Rezervace je potvrzená." },
  offer: { title: "Protinabídka", compose: "offer", send: "Poslat nabídku", silent: "", done: "Nabídka je uložená." },
  cancel: { title: "Odmítnout rezervaci", compose: "declined", send: "Odmítnout a poslat e-mail", silent: "Odmítnout bez e-mailu", done: "Rezervace je zrušená." },
  message: { title: "Napsat hostovi", compose: "message", send: "Poslat e-mail", silent: "", done: "Hotovo." },
  edit: { title: "Upravit rezervaci", compose: "", send: "", silent: "", done: "Změny jsou uložené." },
};

function AvailabilityNote({ info }: { info: ReturnType<Availability["check"]> }) {
  if (!info) return null;
  return <p className={`rounded-md p-3 font-semibold ${info.ok ? "bg-forest/10 text-forest" : "bg-brick/10 text-brick"}`}>{info.text}</p>;
}

export function ReservationDialog({ kind, reservation: r, availability, onClose }: {
  kind: DialogKind;
  reservation: ReservationDoc;
  availability: Availability;
  onClose: () => void;
}) {
  // Už potvrzenou rezervaci rušíme, nepotvrzenou žádost odmítáme.
  const copy = kind === "cancel" && r.status === "confirmed"
    ? { title: "Zrušit rezervaci", compose: "cancelled", send: "Zrušit a poslat e-mail", silent: "Zrušit bez e-mailu", done: "Rezervace je zrušená." }
    : texts[kind];
  const { run, busy } = useAction();
  const [terms, setTerms] = useState<ReservationTerms>(() => pickTerms(r.type, r));
  const [mail, setMail] = useState<(MailText & { token?: string }) | null>(null);
  const choosesTerms = kind === "edit" || kind === "offer";
  const writesMail = kind !== "edit" && Boolean(r.email);

  async function compose() {
    await run(async () => setMail(await adminPost("compose", { id: r.id, kind: copy.compose, terms: kind === "offer" ? terms : {} })));
  }

  useEffect(() => {
    if (!choosesTerms && writesMail) void compose();
    // Text se připravuje jednou při otevření, potom už ho mění jen správce.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function finish(withMail: boolean) {
    const body =
      kind === "edit"
        ? { action: "update", id: r.id, terms }
        : {
            action: kind,
            id: r.id,
            mail: withMail && mail ? { subject: mail.subject, body: mail.body } : null,
            ...(kind === "offer" && { terms, token: mail?.token }),
          };
    if (await run(() => adminPost("reservations", body), copy.done)) onClose();
  }

  const showsTerms = choosesTerms && !mail;
  return (
    <Modal title={copy.title} onClose={onClose}>
      <div className="space-y-5">
        {showsTerms && (
          <>
            {kind === "offer" && <p className="text-wood-dark">Upravte termín nebo pokoj tak, jak vám vyhovuje. Host nabídku přijme nebo odmítne jedním kliknutím v e-mailu.</p>}
            <TermsForm type={r.type} value={terms} rooms={availability.rooms} onChange={setTerms} />
          </>
        )}
        {kind !== "cancel" && kind !== "message" && <AvailabilityNote info={availability.check(r.type, terms, r.id)} />}

        {mail && (
          <>
            <p className="text-wood-dark">
              Komu: <strong className="text-ink">{r.email}</strong>, jazyk: {localeNames[r.locale ?? "cs"].toLowerCase()}
            </p>
            <MailEditor value={mail} onChange={(value) => setMail({ ...mail, ...value })} />
          </>
        )}
        {!mail && !choosesTerms && writesMail && <p className="animate-pulse text-wood-dark">{busy ? "Připravuji e-mail…" : "E-mail se nepodařilo připravit."}</p>}
        {!r.email && kind !== "edit" && <p className="rounded-md bg-ochre-light p-3">U rezervace není e-mail, dejte hostovi vědět po telefonu {r.phone}.</p>}

        <div className="flex flex-wrap gap-3 border-t border-wood-light/60 pt-5">
          {kind === "edit" && <button type="button" disabled={busy} onClick={() => finish(false)} className="btn-primary">Uložit změny</button>}
          {kind === "offer" && !mail && <button type="button" disabled={busy || !r.email} onClick={compose} className="btn-primary disabled:opacity-50">{busy ? "Připravuji…" : "Pokračovat k e-mailu"}</button>}
          {mail && <button type="button" disabled={busy || !mail.body.trim() || !mail.subject.trim()} onClick={() => finish(true)} className="btn-primary disabled:opacity-50">{busy ? "Pracuji…" : copy.send}</button>}
          {mail && (
            <MailPreviewButton
              disabled={!mail.body.trim()}
              request={{
                kind: "mail",
                subject: mail.subject,
                body: mail.body,
                tone: { confirmed: "confirmed", offer: "offer", declined: "declined", cancelled: "cancelled" }[copy.compose],
                type: r.type,
                locale: r.locale ?? "cs",
              }}
            />
          )}
          {kind === "offer" && mail && <button type="button" disabled={busy} onClick={() => setMail(null)} className="btn-secondary">Zpět k termínu</button>}
          {copy.silent && <button type="button" disabled={busy} onClick={() => finish(false)} className="btn-secondary disabled:opacity-50">{copy.silent}</button>}
        </div>
      </div>
    </Modal>
  );
}

/** Rezervace přijatá po telefonu nebo osobně. */
export function CreateDialog({ types, availability, onClose }: { types: readonly ReservationType[]; availability: Availability; onClose: () => void }) {
  const { run, busy } = useAction();
  const [type, setType] = useState(types[0]);
  const [terms, setTerms] = useState(() => emptyTerms(types[0], availability.rooms));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { name, phone, email, details, locale } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const reservation = { type, name, phone, email, details: details || null, locale, ...pickTerms(type, terms) };
    if (await run(() => adminPost("reservations", { action: "create", reservation }), "Rezervace je zapsaná a platí.")) onClose();
  }

  return (
    <Modal title="Zapsat rezervaci" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <p className="text-wood-dark">Pro rezervace po telefonu. Rovnou platí a ukáže se v kalendáři, e-mail se neposílá.</p>
        {types.length > 1 && (
          <div className="flex gap-2">
            {types.map((t) => (
              <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className="chip">{typeNames[t]}</button>
            ))}
          </div>
        )}
        <TermsForm type={type} value={terms} rooms={availability.rooms} onChange={setTerms} />
        <AvailabilityNote info={availability.check(type, terms)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Jméno"><input name="name" required minLength={2} maxLength={100} className="field-input" /></Field>
          <Field label="Telefon"><input name="phone" type="tel" maxLength={30} className="field-input" /></Field>
          <Field label="E-mail (nepovinné)"><input name="email" type="email" maxLength={150} className="field-input" /></Field>
          <Field label="Jazyk hosta">
            <select name="locale" className="field-input">
              {(Object.entries(localeNames) as [Locale, string][]).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Poznámka"><textarea name="details" rows={3} maxLength={3000} className="field-input" /></Field>
        <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">{busy ? "Ukládám…" : "Zapsat rezervaci"}</button>
      </form>
    </Modal>
  );
}
