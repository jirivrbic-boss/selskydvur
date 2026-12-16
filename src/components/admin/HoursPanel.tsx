"use client";

import { useState, type FormEvent } from "react";
import { doc, setDoc } from "firebase/firestore";
import { ConfirmButton, Field, ListState, PageTitle, SaveBar, Toggle } from "@/components/admin/AdminUi";
import { useAction, useToast } from "@/components/admin/Toast";
import { refreshWeb } from "@/lib/admin-api";
import { formatDay, pragueNow } from "@/lib/dates";
import { getFirebaseDb } from "@/lib/firebase";
import { areas, emptyHours, exceptionAreas, hoursForDate, upcomingExceptions, type Area, type DayHours, type Hours, type HoursException } from "@/lib/hours";
import { plain, useDocument } from "@/lib/use-firestore";

const areaLabels: Record<Area, string> = { restaurant: "Restaurace", pension: "Penzion", events: "Svatby a akce" };
const areaList = (list: Area[]) => (list.length === areas.length ? "Celý statek" : list.map((a) => areaLabels[a]).join(", "));

const dayNames = ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"];

export function HoursPanel() {
  const { data, state } = useDocument<Hours>("settings/hours");
  const saved = data?.week?.length === 7 ? { week: data.week, exceptions: data.exceptions ?? [] } : null;
  return (
    <div>
      <PageTitle hint="Změna je na webu hned po uložení: na úvodní stránce, v restauraci, v kontaktu, v patičce i u rezervace stolu.">Provozní doba</PageTitle>
      <ListState state={state}>
        <HoursEditor saved={saved} />
      </ListState>
    </div>
  );
}

function HoursEditor({ saved }: { saved: Hours | null }) {
  const { run, busy } = useAction();
  const toast = useToast();
  const [edited, setEdited] = useState<DayHours[] | null>(null);
  const week = edited ?? saved?.week ?? emptyHours.week;
  const today = pragueNow().date;

  const write = (hours: Hours, done: string) =>
    run(async () => {
      await setDoc(doc(getFirebaseDb(), "settings", "hours"), plain(hours), { merge: true });
      await refreshWeb();
    }, done);
  const writeExceptions = (exceptions: HoursException[], done: string) =>
    write({ week: saved!.week, exceptions: exceptions.filter((e) => e.to >= today) }, done);
  const setDay = (index: number, change: Partial<DayHours>) => setEdited(week.map((d, i) => (i === index ? { ...d, ...change } : d)));

  async function saveWeek() {
    if (week.some((d) => !d.closed && d.close <= d.open)) return toast("Zavírací čas musí být později než otevírací.", "error");
    if (await write({ week, exceptions: saved?.exceptions ?? emptyHours.exceptions }, "Provozní doba je na webu.")) setEdited(null);
  }

  return (
    <div className="space-y-10">
      {saved ? (
        <TodayCard hours={saved} busy={busy} onChange={writeExceptions} />
      ) : (
        <p className="rounded-md bg-ochre-light p-5 text-lg font-semibold">
          Provozní doba na webu zatím není. Nastavte dny níže a uložte je, potom půjde jedním tlačítkem zavřít i dnešek.
        </p>
      )}

      <section>
        <h2 className="mb-3 text-2xl font-semibold">Běžný týden</h2>
        <ul className="divide-y divide-wood-light/50 rounded-md border border-wood-light/50 bg-cream px-4">
          {week.map((day, i) => (
            <li key={dayNames[i]} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-2.5">
              <div className="min-w-28 flex-1 font-serif text-lg font-semibold sm:flex-none">{dayNames[i]}</div>
              <div className="w-32">
                <Toggle checked={!day.closed} onChange={(open) => setDay(i, { closed: !open })}>{day.closed ? "Zavřeno" : "Otevřeno"}</Toggle>
              </div>
              {!day.closed && <TimeRange day={day} label={dayNames[i]} onChange={(change) => setDay(i, change)} />}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setEdited(week.map(() => ({ ...week[0] })))} className="text-link mt-3 cursor-pointer">
          Použít pondělí pro celý týden
        </button>
        {saved ? (
          <SaveBar show={edited !== null} busy={busy} onSave={saveWeek} onDiscard={() => setEdited(null)} />
        ) : (
          <button type="button" disabled={busy} onClick={saveWeek} className="btn-primary mt-5 block w-full sm:w-auto">Uložit na web</button>
        )}
      </section>

      {saved && <Exceptions hours={saved} busy={busy} onChange={writeExceptions} />}
    </div>
  );
}

function TimeRange({ day, label, onChange }: { day: DayHours; label: string; onChange: (change: Partial<DayHours>) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input type="time" step={900} required aria-label={`${label}: otevíráme`} value={day.open} onChange={(e) => onChange({ open: e.target.value })} className="field-input w-28 px-2" />
      <span aria-hidden>–</span>
      <input type="time" step={900} required aria-label={`${label}: zavíráme`} value={day.close} onChange={(e) => onChange({ close: e.target.value })} className="field-input w-28 px-2" />
    </div>
  );
}

type ChangeExceptions = (exceptions: HoursException[], done: string) => Promise<boolean>;

/** Rychlé ovládání dneška z telefonu. */
function TodayCard({ hours, busy, onChange }: { hours: Hours; busy: boolean; onChange: ChangeExceptions }) {
  const today = pragueNow().date;
  const now = hoursForDate(hours, today);
  const regular = hoursForDate({ ...hours, exceptions: hours.exceptions.filter((e) => e.id !== `den-${today}`) }, today);
  const changed = hours.exceptions.some((e) => e.id === `den-${today}`);
  const [range, setRange] = useState<DayHours | null>(null);
  const others = hours.exceptions.filter((e) => e.id !== `den-${today}`);
  const set = (day: DayHours, done: string) => onChange([...others, { ...day, id: `den-${today}`, from: today, to: today, note: "", areas: ["restaurant"] }], done);

  return (
    <section className={`rounded-md p-5 md:p-7 ${now.closed ? "bg-brick text-cream" : "bg-forest text-cream"}`}>
      <p>{formatDay(today, "cs")}</p>
      <p aria-live="polite" className="font-serif text-3xl font-semibold">
        {now.closed ? "Dnes je zavřeno" : `Dnes je otevřeno ${now.open}–${now.close}`}
      </p>
      {now.exception?.note && <p className="mt-1">{now.exception.note}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {!now.closed && (
          <button type="button" disabled={busy} onClick={() => set({ closed: true, open: regular.open, close: regular.close }, "Na webu je, že dnes máte zavřeno.")} className="btn-secondary btn-light">Dnes zavřít</button>
        )}
        <button type="button" disabled={busy} onClick={() => setRange(range ? null : { closed: false, open: now.open, close: now.close })} className="btn-secondary btn-light">Dnes jiný čas</button>
        {changed && <button type="button" disabled={busy} onClick={() => onChange(others, "Dnes zase platí běžná doba.")} className="btn-secondary btn-light">Zpět na běžnou dobu</button>}
      </div>
      {range && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (range.close > range.open && (await set(range, "Dnešní doba je na webu."))) setRange(null);
          }}
          className="rise-in mt-4 flex flex-wrap items-center gap-3"
        >
          <TimeRange day={range} label="Dnes" onChange={(change) => setRange({ ...range, ...change })} />
          <button type="submit" disabled={busy} className="btn-secondary btn-light btn-small">Uložit</button>
        </form>
      )}
    </section>
  );
}

function Exceptions({ hours, busy, onChange }: { hours: Hours; busy: boolean; onChange: ChangeExceptions }) {
  const today = pragueNow().date;
  const empty = { from: today, to: today, note: "", closed: true, open: "11:00", close: "15:00", areas: ["restaurant"] as Area[] };
  const [form, setForm] = useState(empty);
  const list = upcomingExceptions(hours);
  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });

  async function add(e: FormEvent) {
    e.preventDefault();
    const to = form.to < form.from ? form.from : form.to;
    if (!form.areas.length) return;
    // Jiný čas má smysl jen u restaurace, ostatní provozy jsou buď otevřené, nebo zavřené.
    const closed = form.closed || !form.areas.includes("restaurant");
    if (await onChange([...hours.exceptions, { ...form, closed, to, id: crypto.randomUUID() }], "Změna je na webu i v kalendáři.")) setForm(empty);
  }

  return (
    <section>
      <h2 className="text-2xl font-semibold">Zavřeno, svátky a jiné výjimky</h2>
      <p className="mt-1 text-wood-dark">Zavřít jde restauraci, penzion, svatby a akce, nebo celý statek. Hosté to uvidí v kalendáři a na zavřené dny nepůjde poslat rezervaci.</p>
      {list.length > 0 && (
        <ul className="mt-4 space-y-2">
          {list.map((e) => (
            <li key={e.id} className="paper-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{e.from === e.to ? formatDay(e.from, "cs") : `${formatDay(e.from, "cs")} – ${formatDay(e.to, "cs")}`}</p>
                <p><span className="font-semibold">{areaList(exceptionAreas(e))}</span>: {e.closed ? "zavřeno" : `${e.open}–${e.close}`}{e.note && `, ${e.note}`}</p>
              </div>
              <ConfirmButton disabled={busy} question="Opravdu zrušit?" onConfirm={() => onChange(hours.exceptions.filter((x) => x.id !== e.id), "Výjimka je zrušená.")}>Zrušit</ConfirmButton>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="paper-card mt-4 space-y-4 p-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Od"><input type="date" required min={today} value={form.from} onChange={(e) => set({ from: e.target.value, to: form.to < e.target.value ? e.target.value : form.to })} className="field-input" /></Field>
          <Field label="Do (včetně)"><input type="date" required min={form.from} value={form.to} onChange={(e) => set({ to: e.target.value })} className="field-input" /></Field>
        </div>
        <fieldset>
          <legend className="field-label">Čeho se to týká</legend>
          <div className="flex flex-wrap gap-2">
            {areas.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={form.areas.includes(a)}
                onClick={() => set({ areas: form.areas.includes(a) ? form.areas.filter((x) => x !== a) : areas.filter((x) => x === a || form.areas.includes(x)) })}
                className="chip px-3 py-1.5"
              >
                {areaLabels[a]}
              </button>
            ))}
            <button type="button" aria-pressed={form.areas.length === areas.length} onClick={() => set({ areas: [...areas], closed: true })} className="chip px-3 py-1.5">
              Celý statek
            </button>
          </div>
          {!form.areas.length && <p className="mt-2 font-semibold text-brick">Vyberte aspoň jeden provoz.</p>}
        </fieldset>
        {form.areas.length === 1 && form.areas[0] === "restaurant" ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Toggle checked={!form.closed} onChange={(open) => set({ closed: !open })}>{form.closed ? "Zavřeno" : "Otevřeno jinak"}</Toggle>
            {!form.closed && <TimeRange day={form} label="Výjimka" onChange={set} />}
          </div>
        ) : (
          <p className="font-semibold">V těchto dnech bude zavřeno.</p>
        )}
        <Field label="Důvod, uvidí ho hosté (nepovinné)"><input maxLength={120} value={form.note} placeholder="Soukromá akce" onChange={(e) => set({ note: e.target.value })} className="field-input" /></Field>
        <button type="submit" disabled={busy || !form.areas.length} className="btn-primary btn-small">Přidat výjimku</button>
      </form>
    </section>
  );
}
