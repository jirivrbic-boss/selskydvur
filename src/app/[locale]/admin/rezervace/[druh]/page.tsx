import { notFound } from "next/navigation";
import { Need } from "@/components/admin/AdminUi";
import { ReservationsPanel } from "@/components/admin/ReservationsPanel";
import { reservationGroups, type ReservationGroup } from "@/lib/reservation-groups";

export function generateStaticParams() {
  return Object.keys(reservationGroups).map((druh) => ({ druh }));
}

export default async function Page({ params }: { params: Promise<{ druh: string }> }) {
  const { druh } = await params;
  if (!(druh in reservationGroups)) notFound();
  return (
    <Need permission="reservations">
      <ReservationsPanel key={druh} group={druh as ReservationGroup} />
    </Need>
  );
}
