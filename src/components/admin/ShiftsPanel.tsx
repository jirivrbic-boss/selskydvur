"use client";

import { useCallback, useEffect, useState } from "react";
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
  where,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import type { ShiftDoc, ShiftStatus } from "@/types/firestore";
import { countApprovedForDate, getShiftLimit, isDayFull } from "@/lib/shift-limits";
import { ShiftsCalendar } from "@/components/admin/ShiftsCalendar";

function mergeShifts(items: ShiftDoc[]) {
  const map = new Map<string, ShiftDoc>();
  items.forEach((s) => map.set(s.id, s));
  return Array.from(map.values());
}

export function ShiftsPanel() {
  const t = useTranslations("admin");
  const { user, profile, isAdmin } = useAuth();
  const [items, setItems] = useState<ShiftDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (isAdmin) {
        const snap = await getDocs(query(collection(getFirebaseDb(), "shifts"), orderBy("date", "desc")));
        setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShiftDoc, "id">) })));
      } else {
        const [mineSnap, approvedSnap] = await Promise.all([
          getDocs(query(collection(getFirebaseDb(), "shifts"), where("userId", "==", user.uid))),
          getDocs(query(collection(getFirebaseDb(), "shifts"), where("status", "==", "approved"))),
        ]);
        const mine = mineSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShiftDoc, "id">) }));
        const approved = approvedSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ShiftDoc, "id">),
        }));
        setItems(mergeShifts([...mine, ...approved]));
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: ShiftStatus) {
    const shift = items.find((s) => s.id === id);
    if (status === "approved" && shift && isDayFull(items, shift.date)) {
      alert(t("shiftDayFull"));
      return;
    }
    await updateDoc(doc(getFirebaseDb(), "shifts", id), { status });
    await load();
  }

  async function remove(id: string) {
    if (!confirm(t("confirmDelete"))) return;
    await deleteDoc(doc(getFirebaseDb(), "shifts", id));
    await load();
  }

  async function requestDay(dateKey: string) {
    if (!user || !profile) return;
    setBusy(true);
    try {
      await addDoc(collection(getFirebaseDb(), "shifts"), {
        userId: user.uid,
        employeeName: profile.displayName || profile.email,
        date: dateKey,
        status: "requested",
        createdAt: serverTimestamp(),
      });
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function cancelRequest(shiftId: string) {
    setBusy(true);
    try {
      await deleteDoc(doc(getFirebaseDb(), "shifts", shiftId));
      await load();
    } finally {
      setBusy(false);
    }
  }

  const pendingItems = items.filter((s) => s.status === "requested");

  if (loading) {
    return <p className="text-wood-dark/60">{t("loading")}</p>;
  }

  return (
    <div className="space-y-8">
      <ShiftsCalendar
        shifts={items}
        isAdmin={isAdmin}
        userId={user?.uid}
        onRequestDay={requestDay}
        onCancelRequest={cancelRequest}
        onApprove={(id) => updateStatus(id, "approved")}
        onReject={(id) => updateStatus(id, "rejected")}
        onRemove={remove}
        busy={busy}
      />

      {isAdmin && pendingItems.length > 0 && (
        <div>
          <h2 className="mb-4 font-serif text-lg text-wood-deep">{t("shiftAllPending")}</h2>
          <div className="space-y-3">
            {pendingItems.map((s) => {
              const approved = countApprovedForDate(items, s.date);
              const limit = getShiftLimit(s.date);
              return (
                <div key={s.id} className="paper-card p-4">
                  <p className="font-medium text-wood-deep">{s.employeeName}</p>
                  <p className="text-sm text-wood-dark/70">
                    {s.date} · {approved}/{limit}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
