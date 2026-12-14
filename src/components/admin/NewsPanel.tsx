"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, setDoc } from "firebase/firestore";
import { Badge, ConfirmButton, Field, ListState, Modal, PageTitle, Toggle } from "@/components/admin/AdminUi";
import { cleanLocalized, LocalizedFields } from "@/components/admin/LocalizedFields";
import { useAction } from "@/components/admin/Toast";
import { refreshWeb } from "@/lib/admin-api";
import { formatDay, pragueNow } from "@/lib/dates";
import { getFirebaseDb } from "@/lib/firebase";
import { useCollection } from "@/lib/use-firestore";
import type { NewsDoc } from "@/types/firestore";

const fields = [
  { key: "title" as const, label: "Nadpis", required: true },
  { key: "body" as const, label: "Text", rows: 6, required: true },
];

export function NewsPanel() {
  const { items, state } = useCollection<NewsDoc>("news");
  const { run, busy } = useAction();
  const [editing, setEditing] = useState<NewsDoc | null>(null);
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date));
  const update = (item: NewsDoc, change: Partial<NewsDoc>, done: string) =>
    run(async () => {
      await setDoc(doc(getFirebaseDb(), "news", item.id), change, { merge: true });
      await refreshWeb();
    }, done);

  return (
    <div>
      <PageTitle
        hint="Tři poslední se ukážou hned pod úvodem hlavní stránky, všechny jsou na stránce Aktuality."
        action={
          <button type="button" onClick={() => setEditing({ id: "", title: { cs: "" }, body: { cs: "" }, date: pragueNow().date, published: true, pinned: false })} className="btn-primary btn-small">
            Napsat aktualitu
          </button>
        }
      >
        Aktuality
      </PageTitle>
      <ListState state={state} isEmpty={items.length === 0} emptyText="Zatím žádná aktualita. Napište třeba, jak máte otevřeno přes svátky.">
        <ul className="space-y-3">
          {sorted.map((item) => (
            <li key={item.id} className="paper-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-wood-dark">{formatDay(item.date, "cs")}</p>
                  <h2 className="text-xl font-semibold">{item.title.cs}</h2>
                </div>
                <div className="flex gap-2">
                  {item.pinned && <Badge className="bg-ochre text-wood-deep">V liště nahoře</Badge>}
                  <Badge className={item.published ? "bg-forest text-cream" : undefined}>{item.published ? "Na webu" : "Skrytá"}</Badge>
                </div>
              </div>
              <p className="mt-2 line-clamp-3 max-w-[70ch] whitespace-pre-line">{item.body.cs}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={() => setEditing(item)} className="btn-secondary btn-small">Upravit</button>
                <button type="button" disabled={busy} onClick={() => update(item, { published: !item.published }, item.published ? "Aktualita je skrytá." : "Aktualita je na webu.")} className="btn-secondary btn-small">
                  {item.published ? "Skrýt" : "Zveřejnit"}
                </button>
                <ConfirmButton disabled={busy} question="Opravdu smazat?" onConfirm={() => run(async () => { await deleteDoc(doc(getFirebaseDb(), "news", item.id)); await refreshWeb(); }, "Aktualita je smazaná.")}>Smazat</ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      </ListState>
      {editing && <NewsDialog item={editing} others={items} onClose={() => setEditing(null)} />}
    </div>
  );
}

function NewsDialog({ item, others, onClose }: { item: NewsDoc; others: NewsDoc[]; onClose: () => void }) {
  const { run, busy } = useAction();
  const [value, setValue] = useState(item);
  const set = (change: Partial<NewsDoc>) => setValue({ ...value, ...change });

  async function save(e: FormEvent) {
    e.preventDefault();
    const { title, body, date, published, pinned } = value;
    const data = { title: cleanLocalized(title), body: cleanLocalized(body), date, published, pinned };
    const ok = await run(async () => {
      const db = getFirebaseDb();
      if (item.id) await setDoc(doc(db, "news", item.id), data);
      else await addDoc(collection(db, "news"), data);
      // V liště nad webem je místo jen pro jednu.
      if (pinned) {
        const pinnedBefore = others.filter((n) => n.pinned && n.id !== item.id);
        await Promise.all(pinnedBefore.map((n) => setDoc(doc(db, "news", n.id), { pinned: false }, { merge: true })));
      }
      await refreshWeb();
    }, published ? "Aktualita je na webu." : "Aktualita je uložená, na webu není.");
    if (ok) onClose();
  }

  return (
    <Modal title={item.id ? "Upravit aktualitu" : "Nová aktualita"} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <LocalizedFields fields={fields} value={{ title: value.title, body: value.body }} onChange={set} />
        <Field label="Datum"><input type="date" required value={value.date} onChange={(e) => set({ date: e.target.value })} className="field-input sm:w-56" /></Field>
        <div>
          <Toggle checked={value.published} onChange={(published) => set({ published })}>Zveřejnit na webu</Toggle>
          <Toggle checked={value.pinned} onChange={(pinned) => set({ pinned })}>Nadpis ukázat i v zelené liště nad celým webem</Toggle>
        </div>
        <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">{busy ? "Ukládám…" : "Uložit"}</button>
      </form>
    </Modal>
  );
}
