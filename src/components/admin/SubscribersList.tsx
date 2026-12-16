"use client";

import { useMemo, useState } from "react";
import { ConfirmButton } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { adminPost } from "@/lib/admin-api";

export interface Subscriber {
  id: string;
  email: string;
  status: "pending" | "active" | "unsubscribed";
  locale: string;
  since: string | null;
  confirmed: boolean;
}

const statusNames: Record<Subscriber["status"], string> = { active: "Odebírá", pending: "Nepotvrdil", unsubscribed: "Odhlásil se" };
const statusStyle: Record<Subscriber["status"], string> = {
  active: "bg-forest/15 text-forest",
  pending: "bg-ochre-light text-wood-dark",
  unsubscribed: "bg-paper-dark text-wood-dark",
};
const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("cs-CZ") : "");

/** Seznam odběratelů: hledání, filtry, oprava adresy, odhlášení, smazání a stažení do tabulky. */
export function SubscribersList({ subscribers, onChange }: { subscribers: Subscriber[]; onChange: () => void }) {
  const { run, busy } = useAction();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Subscriber["status"] | "all">("all");
  const [locale, setLocale] = useState("all");
  const [editing, setEditing] = useState<{ id: string; email: string } | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subscribers.filter(
      (s) => (status === "all" || s.status === status) && (locale === "all" || s.locale === locale) && (!q || s.email.toLowerCase().includes(q))
    );
  }, [subscribers, query, status, locale]);

  const count = (value: Subscriber["status"]) => subscribers.filter((s) => s.status === value).length;

  async function update(id: string, change: { email?: string; status?: Subscriber["status"] }, done: string) {
    const ok = await run(() => adminPost("newsletter", { action: "update", id, ...change }), done);
    if (ok) {
      setEditing(null);
      onChange();
    }
  }

  function download() {
    const rows = [["E-mail", "Stav", "Jazyk", "Od"], ...shown.map((s) => [s.email, statusNames[s.status], s.locale, formatDate(s.since)])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "odberatele.csv" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="flex-1 text-xl font-semibold">Odběratelé</h2>
        <button type="button" onClick={download} disabled={!shown.length} className="btn-secondary btn-small disabled:opacity-50">
          Stáhnout seznam (Excel)
        </button>
      </div>
      <p className="mt-1 text-sm text-wood-dark">
        Odebírá {count("active")}, nepotvrdilo {count("pending")}, odhlásilo se {count("unsubscribed")}. Každý se přihlásil sám se souhlasem.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Hledat e-mail" aria-label="Hledat e-mail" className="field-input" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Stav" className="field-input">
          <option value="all">Všechny stavy</option>
          <option value="active">Odebírají</option>
          <option value="pending">Nepotvrdili</option>
          <option value="unsubscribed">Odhlásili se</option>
        </select>
        <select value={locale} onChange={(e) => setLocale(e.target.value)} aria-label="Jazyk" className="field-input">
          <option value="all">Všechny jazyky</option>
          <option value="cs">Čeština</option>
          <option value="en">Angličtina</option>
          <option value="de">Němčina</option>
        </select>
      </div>

      {shown.length === 0 ? (
        <p className="mt-4 text-wood-dark">{subscribers.length ? "Filtru nikdo neodpovídá." : "Zatím se nikdo nepřihlásil. Formulář je v patičce webu."}</p>
      ) : (
        <ul className="mt-4 divide-y divide-paper-dark">
          {shown.map((s) => (
            <li key={s.id} className="py-3">
              {editing?.id === s.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void update(s.id, { email: editing.email.trim() }, "E-mail je opravený.");
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    type="email"
                    required
                    autoFocus
                    value={editing.email}
                    onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                    aria-label="Nový e-mail"
                    className="field-input min-w-0 flex-1"
                  />
                  <button type="submit" disabled={busy} className="btn-primary btn-small">Uložit</button>
                  <button type="button" onClick={() => setEditing(null)} className="btn-secondary btn-small">Zrušit</button>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{s.email}</p>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-wood-dark">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${statusStyle[s.status]}`}>{statusNames[s.status]}</span>
                      {s.locale.toUpperCase()} · {formatDate(s.since)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setEditing({ id: s.id, email: s.email })} className="btn-secondary btn-small">Upravit e-mail</button>
                    {s.status === "active" && (
                      <button type="button" disabled={busy} onClick={() => update(s.id, { status: "unsubscribed" }, "Odběratel je odhlášený.")} className="btn-secondary btn-small">
                        Odhlásit
                      </button>
                    )}
                    {s.status === "unsubscribed" && s.confirmed && (
                      <button type="button" disabled={busy} onClick={() => update(s.id, { status: "active" }, "Odběr je znovu zapnutý.")} className="btn-secondary btn-small">
                        Znovu přihlásit
                      </button>
                    )}
                    <ConfirmButton question="Smazat úplně?" onConfirm={() => run(() => adminPost("newsletter", { action: "remove", id: s.id }), "Adresa je smazaná.").then(onChange)}>
                      Smazat
                    </ConfirmButton>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
