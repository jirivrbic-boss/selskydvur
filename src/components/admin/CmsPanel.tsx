"use client";

import { FormEvent, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { ContentDoc } from "@/types/firestore";

const defaultBlocks: Omit<ContentDoc, "id" | "updatedAt">[] = [
  { key: "announcement", title: "Oznámení", body: "" },
  { key: "hero_subtitle", title: "Podnadpis úvodní stránky", body: "" },
  { key: "opening_hours", title: "Otevírací doba", body: "" },
  { key: "contact_note", title: "Poznámka ke kontaktu", body: "" },
];

export function CmsPanel() {
  const t = useTranslations("admin");
  const [blocks, setBlocks] = useState<ContentDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState("");

  async function load() {
    setLoading(true);
    try {
      const snap = await getDocs(collection(getFirebaseDb(), "content"));
      const existing = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ContentDoc, "id">),
      }));
      if (existing.length === 0) {
        setBlocks(defaultBlocks.map((b, i) => ({ ...b, id: `block-${i}` })));
      } else {
        setBlocks(existing);
      }
    } catch {
      setBlocks(defaultBlocks.map((b, i) => ({ ...b, id: `block-${i}` })));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: FormEvent<HTMLFormElement>, block: ContentDoc) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      key: block.key,
      title: fd.get("title") as string,
      body: fd.get("body") as string,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(getFirebaseDb(), "content", block.key), data, { merge: true });
    setSaved(block.key);
    setTimeout(() => setSaved(""), 2000);
    load();
  }

  if (loading) return <p className="text-wood-dark/60">{t("loading")}</p>;

  return (
    <div className="space-y-6">
      <p className="text-sm text-wood-dark/70">{t("cmsHint")}</p>
      {blocks.map((block) => (
        <form
          key={block.key}
          onSubmit={(e) => handleSave(e, block)}
          className="paper-card space-y-4 p-5"
        >
          <input name="title" defaultValue={block.title} className="field-input font-medium" />
          <textarea name="body" rows={4} defaultValue={block.body} className="field-input" />
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-primary">
              {t("save")}
            </button>
            {saved === block.key && <span className="text-sm text-forest">{t("saved")}</span>}
          </div>
        </form>
      ))}
    </div>
  );
}
