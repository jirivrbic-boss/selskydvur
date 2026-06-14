"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { AdminCard } from "@/components/admin/AdminUi";
import { Link } from "@/i18n/routing";

export function DashboardPanel() {
  const t = useTranslations("admin");
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState({
    pendingReservations: 0,
    pendingInquiries: 0,
    pendingShifts: 0,
    events: 0,
  });

  useEffect(() => {
    if (!isAdmin) return;
    async function load() {
      try {
        const [res, inq, shifts, events] = await Promise.all([
          getCountFromServer(query(collection(getFirebaseDb(), "reservations"), where("status", "==", "pending"))),
          getCountFromServer(query(collection(getFirebaseDb(), "inquiries"), where("status", "==", "pending"))),
          getCountFromServer(query(collection(getFirebaseDb(), "shifts"), where("status", "==", "requested"))),
          getCountFromServer(collection(getFirebaseDb(), "events")),
        ]);
        setStats({
          pendingReservations: res.data().count,
          pendingInquiries: inq.data().count,
          pendingShifts: shifts.data().count,
          events: events.data().count,
        });
      } catch {
        /* ignore */
      }
    }
    load();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="paper-card max-w-lg p-6">
        <h2 className="font-serif text-xl text-wood-deep">{t("employeeWelcome")}</h2>
        <p className="mt-2 text-wood-dark/70">{t("employeeHint")}</p>
        <Link href="/admin/smeny" className="btn-primary mt-4 inline-flex">
          {t("nav.myShifts")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-6 text-wood-dark/70">{t("dashboardIntro")}</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminCard title={t("stats.pendingReservations")} value={stats.pendingReservations} />
        <AdminCard title={t("stats.pendingInquiries")} value={stats.pendingInquiries} />
        <AdminCard title={t("stats.pendingShifts")} value={stats.pendingShifts} />
        <AdminCard title={t("stats.events")} value={stats.events} />
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/rezervace" className="paper-card block p-4 transition hover:shadow-md">
          {t("nav.reservations")} →
        </Link>
        <Link href="/admin/smeny" className="paper-card block p-4 transition hover:shadow-md">
          {t("nav.shifts")} →
        </Link>
        <Link href="/admin/cms" className="paper-card block p-4 transition hover:shadow-md">
          {t("nav.cms")} →
        </Link>
      </div>
    </div>
  );
}
