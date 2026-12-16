"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, setDoc } from "firebase/firestore";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { OccupancyBar } from "@/components/events/EventsCalendar";
import { Badge, ConfirmButton, Field, ListState, PageTitle, Toggle } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { useAvailability } from "@/components/admin/useAvailability";
import { refreshWeb } from "@/lib/admin-api";
import { formatLongDay, pragueNow } from "@/lib/dates";
import { getFirebaseDb } from "@/lib/firebase";
import { localize } from "@/lib/localized";
import { areas, closuresOn, type Area } from "@/lib/hours";
import { freeRooms } from "@/lib/occupancy";
import type { EventDoc } from "@/types/firestore";

const closedLabels: Record<Area, string> = { restaurant: "Restaurace zavřená", pension: "Penzion zavřený", events: "Svatby a akce zavřené" };

const kinds = { public: "Veřejná akce", wedding: "Svatba", private: "Soukromá akce" };

export function CalendarPanel() {
  const { rooms, stays, events, hours, state } = useAvailability();
  const [selected, setSelected] = useState(pragueNow().date);
  const [editing, setEditing] = useState<EventDoc | null>(null);
  const { run, busy } = useAction();
  const total = Math.max(1, rooms.reduce((sum, r) => sum + r.count, 0));
  const free = (key: string) => rooms.reduce((sum, r) => sum + freeRooms(r, stays, key), 0);
  const dayEvents = events.filter((e) => e.date === selected);
  const closures = closuresOn(hours, selected);
  const special = (key: string) => closuresOn(hours, key).filter((c) => c.special);

  return (
    <div>
      <PageTitle hint="Stejný kalendář vidí hosté. Potvrzené svatby, akce a pokoje se sem zapisují samy, ostatní dny zaberte ručně.">Kalendář</PageTitle>
      <ListState state={state}>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="paper-card self-start p-4">
            <MonthCalendar
              onSelect={(key) => { setSelected(key); setEditing(null); }}
              day={(key) => ({
                tone: key === selected ? "selected" : events.some((e) => e.date === key) ? "taken" : special(key).length ? "closed" : "free",
                hint: [...special(key).map((c) => closedLabels[c.area]), ...events.filter((e) => e.date === key).map((e) => e.title)].join(", ") || undefined,
                extra: <OccupancyBar share={1 - free(key) / total} />,
              })}
            />
          </div>
          <div key={selected} className="rise-in">
            <h2 className="text-2xl font-semibold first-letter:uppercase">{formatLongDay(selected, "cs")}</h2>
            {closures.length > 0 && (
              <p className="closed-day mt-2 rounded-md p-3 font-semibold">
                {closures.length === areas.length ? "Celý statek má zavřeno" : closures.map((c) => closedLabels[c.area]).join(", ")}
                {closures.find((c) => c.note)?.note && `, ${closures.find((c) => c.note)!.note}`}
                <span className="block text-sm font-normal">Mění se v části Provozní doba.</span>
              </p>
            )}
            <ul className="mt-2">
              {rooms.map((r) => <li key={r.id}>{localize(r.name, "cs")}: volno {freeRooms(r, stays, selected)} z {r.count}</li>)}
            </ul>
            <ul className="mt-4 space-y-3">
              {dayEvents.map((e) => (
                <li key={e.id} className="paper-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold">{e.title}</h3>
                    <Badge className={e.blocks ? "bg-brick text-cream" : undefined}>{e.blocks ? "Den je zabraný" : "Den zůstává volný"}</Badge>
                  </div>
                  {e.description && <p className="mt-1 whitespace-pre-line">{e.description}</p>}
                  {e.reservationId ? (
                    <p className="mt-2 text-sm text-wood-dark">Vzniklo z rezervace. Změníte ho v části Svatby a akce.</p>
                  ) : (
                    <div className="mt-3 flex items-center gap-4">
                      <button type="button" onClick={() => setEditing(e)} className="btn-secondary btn-small">Upravit</button>
                      <ConfirmButton disabled={busy} question="Opravdu smazat?" onConfirm={() => run(async () => { await deleteDoc(doc(getFirebaseDb(), "events", e.id)); await refreshWeb(); setEditing(null); }, "Akce je smazaná.")}>Smazat</ConfirmButton>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <EventForm key={editing?.id ?? "new"} date={selected} event={editing} onDone={() => setEditing(null)} />
          </div>
        </div>
      </ListState>
    </div>
  );
}

function EventForm({ date, event, onDone }: { date: string; event: EventDoc | null; onDone: () => void }) {
  const { run, busy } = useAction();
  const [kind, setKind] = useState<keyof typeof kinds>(event?.kind ?? "private");
  const [title, setTitle] = useState(event?.title ?? "");
  const [blocks, setBlocks] = useState(event?.blocks ?? true);
  const [description, setDescription] = useState(event?.description ?? "");

  async function save(e: FormEvent) {
    e.preventDefault();
    const data = { date, kind, blocks, title: title.trim() || kinds[kind], description: kind === "public" ? description.trim() : "" };
    const ok = await run(async () => {
      const db = getFirebaseDb();
      if (event) await setDoc(doc(db, "events", event.id), data);
      else await addDoc(collection(db, "events"), data);
      await refreshWeb();
    }, "Kalendář je uložený.");
    if (!ok) return;
    setTitle("");
    setDescription("");
    onDone();
  }

  return (
    <form onSubmit={save} className="paper-card mt-5 space-y-4 p-5">
      <h3 className="text-xl font-semibold">{event ? "Upravit" : "Přidat do tohoto dne"}</h3>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(kinds) as (keyof typeof kinds)[]).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setBlocks(k !== "public"); }} className="chip px-3 py-1.5">{kinds[k]}</button>
        ))}
      </div>
      {kind === "public" ? (
        <>
          <Field label="Název"><input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" /></Field>
          <Field label="Popis pro hosty"><textarea rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} className="field-input" /></Field>
        </>
      ) : (
        <p className="text-wood-dark">Hosté uvidí jen „{kinds[kind].toLowerCase()}“, žádná jména.</p>
      )}
      <Toggle checked={blocks} onChange={setBlocks}>Den je zabraný, nejde na něj poptat svatbu ani akci</Toggle>
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="btn-primary btn-small">{busy ? "Ukládám…" : event ? "Uložit" : "Přidat"}</button>
        {event && <button type="button" onClick={onDone} className="btn-secondary btn-small">Zrušit úpravu</button>}
      </div>
    </form>
  );
}
