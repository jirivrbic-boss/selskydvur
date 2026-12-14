"use client";

import { useMemo, useState } from "react";
import { Badge, ConfirmButton, ListState, PageTitle, StatusBadge, Tabs } from "@/components/admin/AdminUi";
import { CreateDialog, ReservationDialog, type DialogKind } from "@/components/admin/ReservationDialogs";
import { useAction } from "@/components/admin/Toast";
import { useAvailability } from "@/components/admin/useAvailability";
import { localeNames } from "@/i18n/config";
import { adminPost } from "@/lib/admin-api";
import { formatTimestamp } from "@/lib/admin-format";
import { pragueNow } from "@/lib/dates";
import { describeDate, describeDetails, endOf, reservationGroups, startOf, typeNames, type ReservationGroup } from "@/lib/reservation-groups";
import { useCollection } from "@/lib/use-firestore";
import type { ReservationDoc } from "@/types/firestore";

type Filter = "pending" | "offered" | "confirmed" | "history";

function filterOf(r: ReservationDoc, today: string): Filter {
  if (r.status === "pending" || r.status === "offered") return r.status;
  return r.status === "confirmed" && endOf(r) >= today ? "confirmed" : "history";
}

export function ReservationsPanel({ group }: { group: ReservationGroup }) {
  const { title, types } = reservationGroups[group];
  const { items, state } = useCollection<ReservationDoc>("reservations");
  const availability = useAvailability();
  const [filter, setFilter] = useState<Filter>("pending");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [dialog, setDialog] = useState<{ kind: DialogKind; id: string } | null>(null);
  const today = pragueNow().date;

  const mine = useMemo(() => items.filter((r) => (types as readonly string[]).includes(r.type)), [items, types]);
  const count = (f: Filter) => mine.filter((r) => filterOf(r, today) === f).length;
  const search = query.trim().toLowerCase();
  const shown = mine
    .filter((r) => (search ? `${r.name} ${r.email} ${r.phone}`.toLowerCase().includes(search) : filterOf(r, today) === filter))
    .sort((a, b) => (filter === "history" ? startOf(b).localeCompare(startOf(a)) : startOf(a).localeCompare(startOf(b))));
  const selected = dialog && items.find((r) => r.id === dialog.id);

  return (
    <div>
      <PageTitle action={<button type="button" onClick={() => setCreating(true)} className="btn-primary btn-small">Zapsat rezervaci</button>}>
        {title}
      </PageTitle>
      <Tabs
        label="Stav rezervací"
        value={filter}
        onChange={(f) => { setFilter(f); setQuery(""); }}
        options={[
          ["pending", "Čekají na vás", count("pending")],
          ["offered", "Čekají na hosta"],
          ["confirmed", "Potvrzené"],
          ["history", "Historie"],
        ]}
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Hledat rezervaci"
        placeholder="Hledat jméno, telefon nebo e-mail ve všech"
        className="field-input mb-5"
      />
      <ListState state={state} isEmpty={shown.length === 0} emptyText={search ? "Nikdo takový tu není." : filter === "pending" ? "Všechno je vyřízené." : "Tady zatím nic není."}>
        <div key={filter} className="rise-in space-y-4">
          {shown.map((r) => (
            <ReservationCard key={r.id} reservation={r} availability={availability} onOpen={(kind) => setDialog({ kind, id: r.id })} />
          ))}
        </div>
      </ListState>
      {creating && <CreateDialog types={types} availability={availability} onClose={() => setCreating(false)} />}
      {dialog && selected && (
        <ReservationDialog key={`${dialog.kind}-${dialog.id}`} kind={dialog.kind} reservation={selected} availability={availability} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}

function ReservationCard({ reservation: r, availability, onOpen }: {
  reservation: ReservationDoc;
  availability: ReturnType<typeof useAvailability>;
  onOpen: (kind: DialogKind) => void;
}) {
  const { run, busy } = useAction();
  const act = (body: object, done: string) => run(() => adminPost("reservations", { id: r.id, ...body }), done);
  const info = r.status === "pending" ? availability.check(r.type, r, r.id) : null;
  const lastMail = r.mails?.at(-1);
  const open = r.status === "pending" || r.status === "offered";

  return (
    <article className={`paper-card p-5 ${r.status === "pending" ? "border-l-8 border-l-ochre" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{describeDate(r)}</h2>
          <p className="mt-1 text-lg">{describeDetails(r, availability.rooms).join(", ")}</p>
        </div>
        <div className="flex gap-2">
          {(r.type === "wedding" || r.type === "event") && <Badge>{typeNames[r.type]}</Badge>}
          <StatusBadge status={r.status} />
        </div>
      </div>

      {info && <p className={`mt-3 font-semibold ${info.ok ? "text-forest" : "text-brick"}`}>{info.text}</p>}
      {r.status === "offered" && r.offer && (
        <p className="mt-3 rounded-md bg-ochre-light p-3">
          Nabídli jste: <strong>{describeDate({ ...r, ...r.offer.terms })}</strong>, {describeDetails({ ...r, ...r.offer.terms }, availability.rooms).join(", ")}
        </p>
      )}

      <p className="mt-4">
        <strong>{r.name}</strong>
        {r.phone && <>, <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="text-link">{r.phone}</a></>}
        {r.email && <>, <span className="break-all">{r.email}</span></>}
        {r.locale && r.locale !== "cs" && <> ({localeNames[r.locale].toLowerCase()})</>}
      </p>
      {r.details && <p className="mt-2 max-w-[65ch] whitespace-pre-line rounded-md bg-paper p-3">{r.details}</p>}
      {lastMail && !lastMail.sent && (
        <p className="mt-3 rounded-md bg-brick/10 p-3 font-semibold text-brick">
          E-mail „{lastMail.subject}“ neodešel.{" "}
          <button type="button" disabled={busy} onClick={() => act({ action: "message", mail: { subject: lastMail.subject, body: lastMail.body } }, "Hotovo.")} className="cursor-pointer underline">
            Poslat znovu
          </button>
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {open && <button type="button" disabled={busy} onClick={() => onOpen("confirm")} className="btn-primary btn-small">Schválit</button>}
        {open && <button type="button" disabled={busy} onClick={() => onOpen("offer")} className="btn-secondary btn-small">Protinabídka</button>}
        {r.status !== "cancelled" && r.status !== "completed" && <button type="button" disabled={busy} onClick={() => onOpen("edit")} className="btn-secondary btn-small">Upravit</button>}
        {r.status === "confirmed" && endOf(r) <= pragueNow().date && (
          <button type="button" disabled={busy} onClick={() => act({ action: "complete" }, "Rezervace je dokončená.")} className="btn-secondary btn-small">Dokončeno</button>
        )}
        {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="btn-secondary btn-small">Zavolat</a>}
        {r.email && <button type="button" disabled={busy} onClick={() => onOpen("message")} className="btn-secondary btn-small">Napsat e-mail</button>}
        {(open || r.status === "confirmed") && (
          <button type="button" disabled={busy} onClick={() => onOpen("cancel")} className="btn-delete px-2">{open ? "Odmítnout" : "Zrušit rezervaci"}</button>
        )}
        {(r.status === "cancelled" || r.status === "completed") && (
          <>
            <button type="button" disabled={busy} onClick={() => act({ action: "reopen" }, "Rezervace znovu čeká na schválení.")} className="btn-secondary btn-small">Vrátit mezi čekající</button>
            <ConfirmButton disabled={busy} question="Opravdu smazat natrvalo?" onConfirm={() => act({ action: "delete" }, "Rezervace je smazaná.")}>Smazat</ConfirmButton>
          </>
        )}
      </div>

      {Boolean(r.mails?.length || r.createdAt) && (
        <details className="mt-4 text-sm text-wood-dark">
          <summary className="cursor-pointer py-1">
            {r.source === "admin" ? "Zapsáno" : "Přišlo"} {formatTimestamp(r.createdAt)}
            {r.mails?.length ? `, e-mailů hostovi: ${r.mails.length}` : ""}
          </summary>
          {r.mails?.map((m) => (
            <div key={m.at} className="mt-2 rounded-md bg-paper p-3">
              <p className="font-semibold">
                {new Date(m.at).toLocaleString("cs")}: {m.subject} {!m.sent && "(neodesláno)"}
              </p>
              <p className="mt-1 whitespace-pre-line">{m.body}</p>
            </div>
          ))}
        </details>
      )}
    </article>
  );
}
