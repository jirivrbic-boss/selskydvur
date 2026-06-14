"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  collection,
  getDocs,
  orderBy,
  query,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { ReservationDoc, ReservationStatus } from "@/types/firestore";
import { StatusBadge, reservationStatuses } from "@/components/admin/AdminUi";

export function ReservationsPanel() {
  const t = useTranslations("admin");
  const [items, setItems] = useState<ReservationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ReservationStatus | "all">("all");

  async function load() {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(getFirebaseDb(), "reservations"), orderBy("createdAt", "desc")));
      setItems(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReservationDoc, "id">) }))
      );
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: ReservationStatus) {
    await updateDoc(doc(getFirebaseDb(), "reservations", id), { status });
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  async function remove(id: string) {
    if (!confirm(t("confirmDelete"))) return;
    await deleteDoc(doc(getFirebaseDb(), "reservations", id));
    setItems((prev) => prev.filter((r) => r.id !== id));
  }

  const filtered = filter === "all" ? items : items.filter((r) => r.status === filter);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1 text-sm ${filter === "all" ? "bg-wood-dark text-cream" : "bg-wood-light/20"}`}
        >
          {t("filterAll")}
        </button>
        {reservationStatuses.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1 text-sm capitalize ${filter === s ? "bg-wood-dark text-cream" : "bg-wood-light/20"}`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-wood-dark/60">{t("loading")}</p>
      ) : filtered.length === 0 ? (
        <p className="text-wood-dark/60">{t("empty")}</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="paper-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-wood-deep">
                    {r.name} · {r.type}
                  </p>
                  <p className="text-sm text-wood-dark/70">
                    {r.email} · {r.phone}
                  </p>
                  {r.date && (
                    <p className="mt-1 text-sm text-wood-dark/60">
                      {r.date}
                      {r.time ? ` ${r.time}` : ""}
                      {r.checkIn ? ` → ${r.checkOut}` : ""}
                      {r.guests ? ` · ${r.guests} os.` : ""}
                    </p>
                  )}
                  {r.details && (
                    <p className="mt-2 text-sm italic text-wood-dark/80">{r.details}</p>
                  )}
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {reservationStatuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateStatus(r.id, s)}
                    disabled={r.status === s}
                    className="rounded-lg border border-wood-light/40 px-3 py-1 text-xs capitalize disabled:opacity-40"
                  >
                    {s}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => remove(r.id)}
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
