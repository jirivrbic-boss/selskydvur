"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, setDoc, writeBatch } from "firebase/firestore";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { OccupancyBar } from "@/components/events/EventsCalendar";
import { Badge, ConfirmButton, Field, ListState, PageTitle, Toggle } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { useAvailability } from "@/components/admin/useAvailability";
import { refreshWeb } from "@/lib/admin-api";
import { formatLongDay, pragueNow } from "@/lib/dates";
import { getFirebaseDb } from "@/lib/firebase";
import { localize } from "@/lib/localized";
import { areas, bookingBlocked, closuresOn, type Area, type Hours } from "@/lib/hours";
import { freeRooms } from "@/lib/occupancy";
import type { EventDoc } from "@/types/firestore";

const closedLabels: Record<Area, string> = { restaurant: "Restaurace zavřená", pension: "Penzion zavřený", events: "Svatby a akce zavřené" };

const kinds = { public: "Veřejná akce", wedding: "Svatba", private: "Soukromá akce" };

const blockedLabels: Record<Area, string> = { restaurant: "Stoly nejde rezervovat", pension: "Pokoje nejde rezervovat", events: "Svatby a akce nejde rezervovat" };

type Check = { id: string; label: string } & ({ kind: "wedding" | "private" } | { area: Area });
const checks: Check[] = [
  { id: "wedding", kind: "wedding", label: "Už je tu zarezervovaná svatba" },
  { id: "private", kind: "private", label: "Už je tu zarezervovaná akce" },
  { id: "events", area: "events", label: "Nelze rezervovat svatby a akce" },
  { id: "restaurant", area: "restaurant", label: "Nelze rezervovat stůl" },
  { id: "pension", area: "pension", label: "Nelze rezervovat pokoj" },
];

/** Zaškrtávátka pro jeden nebo více dnů. Každá změna se hned uloží a je vidět na webu. */
const checkOn = (check: Check, day: string, events: EventDoc[], hours: Hours | null) =>
  "kind" in check ? events.some((e) => e.date === day && e.kind === check.kind && e.blocks) : bookingBlocked(hours, day, check.area);

function DayChecks({ days, events, hours }: { days: string[]; events: EventDoc[]; hours: Hours | null }) {
  const { run, busy } = useAction();
  const has = (check: Check, day: string) => checkOn(check, day, events, hours);
  const fromReservation = (check: Check) =>
    "kind" in check && events.some((e) => days.includes(e.date) && e.kind === check.kind && e.reservationId);

  async function toggle(check: Check, on: boolean) {
    const db = getFirebaseDb();
    const where = days.length === 1 ? "Den" : `${days.length} dní`;
    await run(async () => {
      if ("kind" in check) {
        const batch = writeBatch(db);
        for (const day of days) {
          if (on && !has(check, day)) {
            batch.set(doc(db, "events", `kal-${check.kind}-${day}`), { date: day, kind: check.kind, blocks: true, title: kinds[check.kind], description: "" });
          }
          if (!on) {
            events
              .filter((e) => e.date === day && e.kind === check.kind && !e.reservationId)
              .forEach((e) => batch.delete(doc(db, "events", e.id)));
          }
        }
        await batch.commit();
      } else {
        const blocked: Record<string, Area[]> = {};
        for (const day of days) {
          const now = hours?.blocked?.[day] ?? [];
          blocked[day] = on ? [...new Set([...now, check.area])] : now.filter((a) => a !== check.area);
        }
        await setDoc(doc(db, "settings", "hours"), { blocked }, { merge: true });
      }
      await refreshWeb();
    }, on ? `${where}: ${check.label.toLowerCase()}.` : `${where}: zrušeno „${check.label.toLowerCase()}“.`);
  }

  return (
    <fieldset className="paper-card mt-5 space-y-3 p-5" disabled={busy}>
      <legend className="sr-only">Nastavit {days.length === 1 ? "den" : "vybrané dny"}</legend>
      <h3 className="text-xl font-semibold">{days.length === 1 ? "Rychle nastavit den" : "Nastavit všem vybraným dnům"}</h3>
      {checks.map((check) => {
        const count = days.filter((d) => has(check, d)).length;
        const all = count === days.length;
        return (
          <label key={check.id} className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={all}
              ref={(el) => {
                if (el) el.indeterminate = count > 0 && !all;
              }}
              onChange={(e) => toggle(check, e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-olive"
            />
            <span>
              {check.label}
              {count > 0 && !all && <span className="block text-sm text-wood-dark">Platí u {count} z {days.length} vybraných dnů.</span>}
              {all && fromReservation(check) && <span className="block text-sm text-wood-dark">Vzniklo z rezervace, ruší se v části Svatby a akce.</span>}
            </span>
          </label>
        );
      })}
      <p className="text-sm text-wood-dark">
        Zarezervovaná svatba nebo akce se hostům ukáže jako obsazeno, bez jmen. „Nelze rezervovat“ jen vypne rezervace, provoz zůstává otevřený. Celé zavření se nastavuje v Provozní době.
      </p>
    </fieldset>
  );
}

export function CalendarPanel() {
  const { rooms, stays, events, hours, state } = useAvailability();
  const [selected, setSelected] = useState(pragueNow().date);
  const [editing, setEditing] = useState<EventDoc | null>(null);
  const [multi, setMulti] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const { run, busy } = useAction();
  const total = Math.max(1, rooms.reduce((sum, r) => sum + r.count, 0));
  const free = (key: string) => rooms.reduce((sum, r) => sum + freeRooms(r, stays, key), 0);
  const dayEvents = events.filter((e) => e.date === selected);
  const closures = closuresOn(hours, selected);
  const special = (key: string) => closuresOn(hours, key).filter((c) => c.special);
  const noBooking = (key: string) => areas.filter((a) => bookingBlocked(hours, key, a));
  const days = multi ? picked : [selected];

  function pick(key: string) {
    if (!multi) {
      setSelected(key);
      setEditing(null);
      return;
    }
    setPicked((list) => (list.includes(key) ? list.filter((d) => d !== key) : [...list, key].sort()));
  }

  return (
    <div>
      <PageTitle hint="Stejný kalendář vidí hosté. Potvrzené svatby, akce a pokoje se sem zapisují samy, ostatní dny zaberte ručně.">Kalendář</PageTitle>
      <ListState state={state}>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="paper-card self-start p-4">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Toggle
                checked={multi}
                onChange={(on) => {
                  setMulti(on);
                  setPicked(on ? [selected] : []);
                }}
              >
                Vybrat více dnů najednou
              </Toggle>
              {multi && picked.length > 0 && (
                <button type="button" onClick={() => setPicked([])} className="text-sm font-semibold text-wood underline underline-offset-4">
                  Zrušit výběr
                </button>
              )}
            </div>
            <MonthCalendar
              onSelect={pick}
              day={(key) => ({
                tone: days.includes(key) ? "selected" : events.some((e) => e.date === key) ? "taken" : special(key).length || noBooking(key).length ? "closed" : "free",
                hint:
                  [
                    ...special(key).map((c) => closedLabels[c.area]),
                    ...noBooking(key).map((a) => blockedLabels[a]),
                    ...events.filter((e) => e.date === key).map((e) => e.title),
                  ].join(", ") || undefined,
                extra: <OccupancyBar share={1 - free(key) / total} />,
              })}
            />
          </div>
          {multi ? (
            <div className="rise-in">
              <h2 className="text-2xl font-semibold">
                {picked.length ? `Vybráno ${picked.length} ${picked.length === 1 ? "den" : picked.length < 5 ? "dny" : "dní"}` : "Klikejte na dny v kalendáři"}
              </h2>
              {picked.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {picked.map((d) => (
                    <li key={d}>
                      <button type="button" onClick={() => pick(d)} aria-label={`Odebrat ${formatLongDay(d, "cs")}`} className="chip px-3 py-1">
                        {formatLongDay(d, "cs")} ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {picked.length > 0 && <DayChecks days={picked} events={events} hours={hours} />}
            </div>
          ) : (
          <div key={selected} className="rise-in">
            <h2 className="text-2xl font-semibold first-letter:uppercase">{formatLongDay(selected, "cs")}</h2>
            {closures.length > 0 && (
              <p className="closed-day mt-2 rounded-md p-3 font-semibold">
                {closures.length === areas.length ? "Celý statek má zavřeno" : closures.map((c) => closedLabels[c.area]).join(", ")}
                {closures.find((c) => c.note)?.note && `, ${closures.find((c) => c.note)!.note}`}
                <span className="block text-sm font-normal">Mění se v části Provozní doba.</span>
              </p>
            )}
            {checks.some((c) => checkOn(c, selected, events, hours)) && (
              <div className="closed-day mt-2 rounded-md p-3">
                <p className="text-sm">Zaškrtnuto pro tento den (hosté to vidí v kalendáři):</p>
                <ul className="list-disc pl-5 font-semibold">
                  {checks.filter((c) => checkOn(c, selected, events, hours)).map((c) => <li key={c.id}>{c.label}</li>)}
                </ul>
              </div>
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
            <DayChecks days={[selected]} events={events} hours={hours} />
            <EventForm key={editing?.id ?? "new"} date={selected} event={editing} onDone={() => setEditing(null)} />
          </div>
          )}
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
