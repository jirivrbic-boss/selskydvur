"use client";

import { useState } from "react";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { Badge, ConfirmButton, ListState, PageTitle, Tabs } from "@/components/admin/AdminUi";
import { MailEditor, type MailText } from "@/components/admin/MailEditor";
import { useAction, useToast } from "@/components/admin/Toast";
import { localeNames } from "@/i18n/config";
import { adminPost } from "@/lib/admin-api";
import { formatTimestamp } from "@/lib/admin-format";
import { contact } from "@/lib/contact";
import { getFirebaseDb } from "@/lib/firebase";
import { useCollection } from "@/lib/use-firestore";
import type { InquiryDoc } from "@/types/firestore";

type Filter = "pending" | "resolved" | "spam";
const seconds = (m: InquiryDoc) => (m.createdAt as { seconds?: number } | undefined)?.seconds ?? Infinity;
const filterOf = (m: InquiryDoc): Filter => (m.status === "resolved" ? "resolved" : m.category === "spam" ? "spam" : "pending");

export function MessagesPanel() {
  const { items, state } = useCollection<InquiryDoc>("inquiries");
  const [filter, setFilter] = useState<Filter>("pending");
  const { run, busy } = useAction();
  const toast = useToast();
  const shown = items.filter((m) => filterOf(m) === filter).sort((a, b) => seconds(b) - seconds(a));

  function sync() {
    void run(async () => {
      const result = await adminPost<{ status: string; added: number }>("sync", { manual: true });
      toast(
        result.status === "not-configured"
          ? "Schránka ještě není zapojená, chybí heslo k poště."
          : result.added
            ? `Nových zpráv: ${result.added}`
            : "Nic nového nepřišlo.",
        result.status === "not-configured" ? "error" : "ok"
      );
    });
  }

  return (
    <div>
      <PageTitle
        hint={`Zprávy z formuláře a e-maily na ${contact.email}. AI ke každé připraví odpověď v jazyce hosta, odejde až po vašem schválení.`}
        action={<button type="button" disabled={busy} onClick={sync} className="btn-secondary btn-small">{busy ? "Načítám…" : "Načíst poštu"}</button>}
      >
        Zprávy
      </PageTitle>
      <Tabs
        label="Stav zpráv"
        value={filter}
        onChange={setFilter}
        options={[
          ["pending", "Čekají na odpověď", items.filter((m) => filterOf(m) === "pending").length],
          ["resolved", "Vyřízené"],
          ["spam", "Spam"],
        ]}
      />
      <ListState state={state} isEmpty={shown.length === 0} emptyText={filter === "pending" ? "Všechny zprávy jsou vyřízené." : "Tady nic není."}>
        <div key={filter} className="rise-in space-y-5">
          {shown.map((m) => <MessageCard key={m.id} message={m} />)}
        </div>
      </ListState>
    </div>
  );
}

const emptyReply = (m: InquiryDoc): MailText => ({
  subject: m.subject ? `Re: ${m.subject}` : "Odpověď na váš dotaz",
  body: "Dobrý den,\n\n\n\nS pozdravem\nSelský dvůr Nový Drahov",
});

function MessageCard({ message: m }: { message: InquiryDoc }) {
  const { run, busy } = useAction();
  const [edited, setEdited] = useState<MailText | null>(null);
  const [writing, setWriting] = useState(false);
  const pending = m.status === "pending";
  const mail = edited ?? (m.draft ? { subject: m.draft.subject, body: m.draft.body } : emptyReply(m));
  const ref = () => doc(getFirebaseDb(), "inquiries", m.id);

  return (
    <article className="paper-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">{m.subject || m.name}</h2>
          <p className="mt-1 break-words text-wood-dark">
            {m.subject && `${m.name}, `}{m.email}
            {m.phone && <>, <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="text-link">{m.phone}</a></>}
          </p>
          <p className="text-sm text-wood-dark">{formatTimestamp(m.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{m.source === "email" ? "E-mail" : "Formulář"}</Badge>
          {m.locale && m.locale !== "cs" && <Badge className="bg-ochre-light text-wood-deep">{localeNames[m.locale]}</Badge>}
        </div>
      </div>
      <p className="mt-4 max-h-80 max-w-[70ch] overflow-y-auto whitespace-pre-line break-words rounded-md bg-paper p-4">{m.message}</p>

      {m.reply && (
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold">Vaše odpověď z {new Date(m.reply.at).toLocaleString("cs")}</summary>
          <p className="mt-2 whitespace-pre-line rounded-md border border-wood-light/60 p-4">{m.reply.body}</p>
        </details>
      )}

      {pending && (m.draft || writing) && (
        <div className="mt-5 border-t-4 border-ochre pt-4">
          {m.draft && <p className="mb-3 font-semibold">Návrh odpovědi, připravil agent {m.draft.agent}</p>}
          {m.draft && m.draft.checks.length > 0 && (
            <div className="mb-4 rounded-md bg-ochre-light p-4">
              <p className="font-semibold">Než ji pošlete, ověřte:</p>
              <ul className="mt-1 list-disc pl-5">{m.draft.checks.map((check) => <li key={check}>{check}</li>)}</ul>
            </div>
          )}
          <MailEditor value={mail} onChange={setEdited} />
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {pending && (m.draft || writing) && (
          <button type="button" disabled={busy || !mail.body.trim() || !mail.subject.trim()} onClick={() => run(() => adminPost("messages", { action: "reply", id: m.id, ...mail }), "Odpověď odešla.")} className="btn-primary btn-small disabled:opacity-50">
            {busy ? "Pracuji…" : "Schválit a odeslat"}
          </button>
        )}
        {pending && !m.draft && !writing && <button type="button" onClick={() => setWriting(true)} className="btn-primary btn-small">Napsat odpověď</button>}
        {pending && (
          <button type="button" disabled={busy} onClick={async () => { if (await run(() => adminPost("messages", { action: "draft", id: m.id }), "Návrh je připravený.")) setEdited(null); }} className="btn-secondary btn-small disabled:opacity-50">
            {busy ? "AI píše…" : m.draft ? "Připravit jiný návrh" : "Připravit návrh pomocí AI"}
          </button>
        )}
        {pending ? (
          <button type="button" disabled={busy} onClick={() => run(() => updateDoc(ref(), { status: "resolved" }), "Zpráva je vyřízená.")} className="btn-secondary btn-small">Vyřízeno bez odpovědi</button>
        ) : (
          <button type="button" disabled={busy} onClick={() => run(() => updateDoc(ref(), { status: "pending" }), "Zpráva je zpátky mezi čekajícími.")} className="btn-secondary btn-small">Vrátit mezi čekající</button>
        )}
        {m.category === "spam" && <button type="button" disabled={busy} onClick={() => run(() => updateDoc(ref(), { category: "other", status: "pending" }), "Přesunuto mezi zprávy.")} className="btn-secondary btn-small">Není to spam</button>}
        <ConfirmButton disabled={busy} question="Opravdu smazat?" onConfirm={() => run(() => deleteDoc(ref()), "Zpráva je smazaná.")}>Smazat</ConfirmButton>
      </div>
    </article>
  );
}
