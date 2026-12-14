"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, deleteDoc, doc, setDoc } from "firebase/firestore";
import { Badge, ConfirmButton, Field, ListState, Modal, PageTitle, Tabs } from "@/components/admin/AdminUi";
import { cleanLocalized, LocalizedFields } from "@/components/admin/LocalizedFields";
import { useAction } from "@/components/admin/Toast";
import { adminPost, refreshWeb } from "@/lib/admin-api";
import { formatTimestamp } from "@/lib/admin-format";
import { formatDay, pragueNow } from "@/lib/dates";
import { getFirebaseDb } from "@/lib/firebase";
import { useCollection } from "@/lib/use-firestore";
import { faqCategories, type FaqCategory, type FaqDoc, type QuestionDoc } from "@/types/firestore";

const categoryNames: Record<FaqCategory, string> = {
  pension: "Ubytování",
  restaurant: "Restaurace",
  events: "Svatby a akce",
  surroundings: "Výlety a okolí",
  other: "Ostatní",
};
type Text = Pick<FaqDoc, "question" | "answer" | "category">;
const fields = [
  { key: "question" as const, label: "Otázka", required: true },
  { key: "answer" as const, label: "Odpověď", rows: 5, required: true },
];

function FaqFields({ value, onChange }: { value: Text; onChange: (value: Text) => void }) {
  return (
    <div className="space-y-4">
      <LocalizedFields fields={fields} value={{ question: value.question, answer: value.answer }} onChange={(texts) => onChange({ ...value, ...texts })} />
      <Field label="Téma">
        <select value={value.category} onChange={(e) => onChange({ ...value, category: e.target.value as FaqCategory })} className="field-input">
          {faqCategories.map((c) => <option key={c} value={c}>{categoryNames[c]}</option>)}
        </select>
      </Field>
    </div>
  );
}

export function QuestionsPanel() {
  const questions = useCollection<QuestionDoc>("questions");
  const faq = useCollection<FaqDoc>("faq");
  const [tab, setTab] = useState<"new" | "published">("new");
  const [editing, setEditing] = useState<FaqDoc | null>(null);
  const { run, busy } = useAction();
  const published = [...faq.items].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageTitle
        hint="Dotazy ze stránky Dotazy. AI navrhne odpověď ve všech jazycích, na webu se objeví až po vašem schválení."
        action={
          <button type="button" onClick={() => setEditing({ id: "", question: { cs: "" }, answer: { cs: "" }, category: "pension", date: pragueNow().date })} className="btn-primary btn-small">
            Přidat dotaz
          </button>
        }
      >
        Veřejné dotazy
      </PageTitle>
      <Tabs label="Dotazy" value={tab} onChange={setTab} options={[["new", "Čekají na odpověď", questions.items.length], ["published", "Na webu"]]} />
      {tab === "new" ? (
        <ListState state={questions.state} isEmpty={questions.items.length === 0} emptyText="Žádný nový dotaz.">
          <div className="space-y-5">
            {questions.items.map((q) => <QuestionCard key={q.id} question={q} />)}
          </div>
        </ListState>
      ) : (
        <ListState state={faq.state} isEmpty={published.length === 0} emptyText="Na webu zatím žádný dotaz není. Přidejte první, na co se hosté ptají nejčastěji.">
          <ul className="space-y-3">
            {published.map((f) => (
              <li key={f.id} className="paper-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold">{f.question.cs}</h2>
                  <Badge>{categoryNames[f.category]}</Badge>
                </div>
                <p className="mt-2 max-w-[70ch] whitespace-pre-line">{f.answer.cs}</p>
                <p className="mt-2 text-sm text-wood-dark">{formatDay(f.date, "cs")}</p>
                <div className="mt-4 flex items-center gap-4">
                  <button type="button" onClick={() => setEditing(f)} className="btn-secondary btn-small">Upravit</button>
                  <ConfirmButton
                    disabled={busy}
                    question="Opravdu smazat z webu?"
                    onConfirm={() => run(async () => { await deleteDoc(doc(getFirebaseDb(), "faq", f.id)); await refreshWeb(); }, "Dotaz je smazaný.")}
                  >
                    Smazat
                  </ConfirmButton>
                </div>
              </li>
            ))}
          </ul>
        </ListState>
      )}
      {editing && <FaqDialog faq={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function QuestionCard({ question: q }: { question: QuestionDoc }) {
  const { run, busy } = useAction();
  const [edited, setEdited] = useState<Text | null>(null);
  const value = edited ?? {
    question: q.draft?.question ?? { cs: q.question },
    answer: q.draft?.answer ?? { cs: "" },
    category: q.category,
  };

  function publish(e: FormEvent) {
    e.preventDefault();
    void run(
      () => adminPost("questions", { action: "publish", id: q.id, category: value.category, question: cleanLocalized(value.question), answer: cleanLocalized(value.answer) }),
      "Dotaz je na webu."
    );
  }

  return (
    <article className="paper-card p-5">
      <p className="text-sm text-wood-dark">
        {formatTimestamp(q.createdAt)}, {q.email ? `odpověď přijde i na ${q.email}` : "bez e-mailu"}
      </p>
      <p className="mt-2 whitespace-pre-line rounded-md bg-paper p-4 text-lg">{q.question}</p>
      {q.draft && q.draft.checks.length > 0 && (
        <div className="mt-4 rounded-md bg-ochre-light p-4">
          <p className="font-semibold">Než ji zveřejníte, ověřte:</p>
          <ul className="mt-1 list-disc pl-5">{q.draft.checks.map((check) => <li key={check}>{check}</li>)}</ul>
        </div>
      )}
      <form onSubmit={publish} className="mt-5 border-t-4 border-ochre pt-4">
        <FaqFields value={value} onChange={setEdited} />
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button type="submit" disabled={busy} className="btn-primary btn-small disabled:opacity-50">{busy ? "Pracuji…" : "Schválit a zveřejnit"}</button>
          <button type="button" disabled={busy} onClick={async () => { if (await run(() => adminPost("questions", { action: "draft", id: q.id }), "Návrh je připravený.")) setEdited(null); }} className="btn-secondary btn-small disabled:opacity-50">
            {q.draft ? "Připravit jiný návrh" : "Připravit návrh pomocí AI"}
          </button>
          <ConfirmButton disabled={busy} question="Opravdu smazat dotaz?" onConfirm={() => run(() => deleteDoc(doc(getFirebaseDb(), "questions", q.id)), "Dotaz je smazaný.")}>Nezveřejnit a smazat</ConfirmButton>
        </div>
      </form>
    </article>
  );
}

function FaqDialog({ faq, onClose }: { faq: FaqDoc; onClose: () => void }) {
  const { run, busy } = useAction();
  const [value, setValue] = useState<Text>({ question: faq.question, answer: faq.answer, category: faq.category });

  async function save(e: FormEvent) {
    e.preventDefault();
    const data = { question: cleanLocalized(value.question), answer: cleanLocalized(value.answer), category: value.category, date: faq.date };
    const ok = await run(async () => {
      const db = getFirebaseDb();
      if (faq.id) await setDoc(doc(db, "faq", faq.id), data);
      else await addDoc(collection(db, "faq"), data);
      await refreshWeb();
    }, "Dotaz je na webu.");
    if (ok) onClose();
  }

  return (
    <Modal title={faq.id ? "Upravit dotaz" : "Přidat dotaz"} onClose={onClose}>
      <form onSubmit={save}>
        <FaqFields value={value} onChange={setValue} />
        <button type="submit" disabled={busy} className="btn-primary mt-6 disabled:opacity-50">{busy ? "Ukládám…" : "Uložit na web"}</button>
      </form>
    </Modal>
  );
}
