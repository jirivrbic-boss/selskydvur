"use client";

import { FormEvent, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { EventDoc } from "@/types/firestore";

export function EventsPanel() {
  const t = useTranslations("admin");
  const [items, setItems] = useState<EventDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EventDoc | null>(null);

  async function load() {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(getFirebaseDb(), "events"), orderBy("date", "desc")));
      setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventDoc, "id">) })));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      title: fd.get("title") as string,
      date: fd.get("date") as string,
      description: (fd.get("description") as string) || "",
    };
    if (editing) {
      await updateDoc(doc(getFirebaseDb(), "events", editing.id), data);
      setEditing(null);
    } else {
      await addDoc(collection(getFirebaseDb(), "events"), { ...data, createdAt: serverTimestamp() });
    }
    e.currentTarget.reset();
    load();
  }

  async function remove(id: string) {
    if (!confirm(t("confirmDelete"))) return;
    await deleteDoc(doc(getFirebaseDb(), "events", id));
    load();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="paper-card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-serif text-lg text-wood-deep">
          {editing ? t("editEvent") : t("newEvent")}
        </h2>
        <input
          name="title"
          required
          defaultValue={editing?.title}
          placeholder={t("eventTitle")}
          className="field-input sm:col-span-2"
        />
        <input name="date" type="date" required defaultValue={editing?.date} className="field-input" />
        <textarea
          name="description"
          rows={3}
          defaultValue={editing?.description}
          placeholder={t("eventDescription")}
          className="field-input sm:col-span-2"
        />
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" className="btn-primary">
            {editing ? t("save") : t("create")}
          </button>
          {editing && (
            <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
              {t("cancel")}
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-wood-dark/60">{t("loading")}</p>
      ) : items.length === 0 ? (
        <p className="text-wood-dark/60">{t("empty")}</p>
      ) : (
        <div className="space-y-3">
          {items.map((ev) => (
            <div key={ev.id} className="paper-card flex flex-wrap items-start justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-wood-deep">{ev.title}</p>
                <p className="text-sm text-wood-dark/60">{ev.date}</p>
                {ev.description && <p className="mt-1 text-sm text-wood-dark/80">{ev.description}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditing(ev)} className="text-sm underline">
                  {t("edit")}
                </button>
                <button type="button" onClick={() => remove(ev.id)} className="text-sm text-brick underline">
                  {t("delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
