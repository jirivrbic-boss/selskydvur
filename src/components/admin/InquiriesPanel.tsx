"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { InquiryDoc, InquiryStatus } from "@/types/firestore";
import { StatusBadge, inquiryStatuses } from "@/components/admin/AdminUi";

export function InquiriesPanel() {
  const t = useTranslations("admin");
  const [items, setItems] = useState<InquiryDoc[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(getFirebaseDb(), "inquiries"), orderBy("createdAt", "desc")));
      setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryDoc, "id">) })));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: InquiryStatus) {
    await updateDoc(doc(getFirebaseDb(), "inquiries", id), { status });
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  }

  async function remove(id: string) {
    if (!confirm(t("confirmDelete"))) return;
    await deleteDoc(doc(getFirebaseDb(), "inquiries", id));
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div>
      {loading ? (
        <p className="text-wood-dark/60">{t("loading")}</p>
      ) : items.length === 0 ? (
        <p className="text-wood-dark/60">{t("empty")}</p>
      ) : (
        <div className="space-y-4">
          {items.map((inq) => (
            <div key={inq.id} className="paper-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-wood-deep">{inq.name}</p>
                  <p className="text-sm text-wood-dark/70">
                    {inq.email}
                    {inq.phone ? ` · ${inq.phone}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-wood-dark/85">{inq.message}</p>
                </div>
                <StatusBadge status={inq.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {inquiryStatuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateStatus(inq.id, s)}
                    disabled={inq.status === s}
                    className="rounded-lg border border-wood-light/40 px-3 py-1 text-xs capitalize disabled:opacity-40"
                  >
                    {s}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => remove(inq.id)}
                  className="rounded-lg border border-brick/30 px-3 py-1 text-xs text-brick"
                >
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
