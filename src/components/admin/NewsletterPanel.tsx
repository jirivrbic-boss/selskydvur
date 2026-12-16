"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, ConfirmButton, Field, ListState, PageTitle } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { adminGet, adminPost } from "@/lib/admin-api";
import { useCollection } from "@/lib/use-firestore";
import type { NewsDoc } from "@/types/firestore";

interface Subscriber {
  id: string;
  email: string;
  status: "pending" | "active" | "unsubscribed";
  locale: string;
  since: string | null;
}

interface Campaign {
  id: string;
  title: string;
  total: number;
  sent: number;
  failed: number;
  left: number;
  status: "sending" | "done" | "cancelled";
  createdAt: string | null;
  lastBatchAt: number | null;
}

const statusNames: Record<Subscriber["status"], string> = { active: "Odebírá", pending: "Nepotvrdil", unsubscribed: "Odhlásil se" };
const campaignNames: Record<Campaign["status"], string> = { sending: "Rozesílá se", done: "Hotovo", cancelled: "Zastaveno" };
const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleString("cs-CZ", { dateStyle: "short", timeStyle: "short" }) : "");

/** Rozesílání novinek odběratelům, kteří se sami přihlásili a odběr potvrdili. */
export function NewsletterPanel() {
  const { items: news } = useCollection<NewsDoc>("news");
  const { run, busy } = useAction();
  const [data, setData] = useState<{ subscribers: Subscriber[]; campaigns: Campaign[]; hourlyLimit: number } | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [newsId, setNewsId] = useState("");
  const [filter, setFilter] = useState<Subscriber["status"] | "all">("active");

  const load = useCallback(() => {
    adminGet<NonNullable<typeof data>>("newsletter")
      .then((result) => {
        setData(result);
        setState("ready");
      })
      .catch(() => setState("error"));
  }, []);
  useEffect(load, [load]);

  const published = news.filter((n) => n.published).sort((a, b) => b.date.localeCompare(a.date));
  const active = data?.subscribers.filter((s) => s.status === "active").length ?? 0;
  const limit = data?.hourlyLimit ?? 20;
  const hours = Math.max(1, Math.ceil(active / limit));
  const shown = data?.subscribers.filter((s) => filter === "all" || s.status === filter) ?? [];

  async function start() {
    const picked = published.find((n) => n.id === newsId);
    if (!picked) return;
    if (!window.confirm(`Rozeslat „${picked.title.cs}“ ${active} odběratelům? Odejde nejvýš ${limit} e-mailů za hodinu, celé to potrvá asi ${hours} h.`)) return;
    const ok = await run(() => adminPost("newsletter", { action: "start", newsId }), "Rozesílání začalo.");
    if (ok) {
      setNewsId("");
      load();
    }
  }

  return (
    <div>
      <PageTitle hint={`Vyberte novinku z Aktualit a rozešlete ji odběratelům. Kvůli ochraně proti spamu odejde nejvýš ${limit} e-mailů za hodinu, zbytek se posílá sám v dalších hodinách.`}>
        Newsletter
      </PageTitle>
      <ListState state={state}>
        <div className="grid gap-10 xl:grid-cols-[1fr_1fr]">
          <section className="space-y-6">
            <div className="paper-card space-y-4 p-5">
              <h2 className="text-xl font-semibold">Rozeslat novinku</h2>
              <p>
                Potvrzených odběratelů: <strong>{active}</strong>
                {active > 0 && <span className="text-wood-dark"> · rozeslání potrvá asi {hours} h</span>}
              </p>
              <Field label="Novinka">
                <select value={newsId} onChange={(e) => setNewsId(e.target.value)} className="field-input">
                  <option value="">Vyberte zveřejněnou novinku</option>
                  {published.map((n) => (
                    <option key={n.id} value={n.id}>{n.date} · {n.title.cs}</option>
                  ))}
                </select>
              </Field>
              <button type="button" disabled={!newsId || busy || active === 0} onClick={start} className="btn-primary disabled:opacity-50">
                Rozeslat odběratelům
              </button>
              {active === 0 && <p className="text-wood-dark">Zatím nikdo odběr nepotvrdil. Přihlásit se dá v patičce webu.</p>}
            </div>

            <div>
              <h2 className="text-xl font-semibold">Rozesílání</h2>
              {data?.campaigns.length ? (
                <ul className="mt-3 space-y-3">
                  {data.campaigns.map((c) => (
                    <li key={c.id} className="rounded-md bg-paper p-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="flex-1 font-semibold">{c.title}</p>
                        <Badge className={c.status === "sending" ? "bg-ochre text-wood-deep" : c.status === "done" ? "bg-forest text-cream" : "bg-paper-dark text-wood-deep"}>
                          {campaignNames[c.status]}
                        </Badge>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-dark" aria-hidden>
                        <div className="h-full bg-olive" style={{ width: `${c.total ? ((c.total - c.left) / c.total) * 100 : 0}%` }} />
                      </div>
                      <p className="mt-2 text-sm text-wood-dark">
                        Odesláno {c.sent} z {c.total}
                        {c.failed > 0 && `, nepodařilo se ${c.failed}`}
                        {c.status === "sending" && c.left > 0 && `, zbývá ${c.left} (další dávka nejpozději do hodiny)`}
                        {" · "}
                        {formatDate(c.createdAt)}
                      </p>
                      {c.status === "sending" && (
                        <div className="mt-2">
                          <ConfirmButton question="Opravdu zastavit?" onConfirm={() => run(() => adminPost("newsletter", { action: "cancel", id: c.id }), "Rozesílání je zastavené.").then(load)}>
                            Zastavit rozesílání
                          </ConfirmButton>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-wood-dark">Zatím nic neodešlo.</p>
              )}
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="flex-1 text-xl font-semibold">Odběratelé</h2>
              <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="field-input w-auto">
                <option value="active">Odebírají</option>
                <option value="pending">Nepotvrdili</option>
                <option value="unsubscribed">Odhlásili se</option>
                <option value="all">Všichni</option>
              </select>
            </div>
            <p className="mt-2 text-sm text-wood-dark">
              Každý se přihlásil sám se souhlasem a odběr potvrdil odkazem v e-mailu. Kdo napíše, že chce adresu smazat, smažte ji tady.
            </p>
            {shown.length === 0 ? (
              <p className="mt-4 text-wood-dark">Nikdo takový.</p>
            ) : (
              <ul className="mt-4 divide-y divide-paper-dark">
                {shown.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{s.email}</p>
                      <p className="text-sm text-wood-dark">{statusNames[s.status]} · {s.locale.toUpperCase()} · {formatDate(s.since)}</p>
                    </div>
                    <ConfirmButton question="Smazat adresu?" onConfirm={() => run(() => adminPost("newsletter", { action: "remove", id: s.id }), "Adresa je smazaná.").then(load)}>
                      Smazat
                    </ConfirmButton>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </ListState>
    </div>
  );
}
