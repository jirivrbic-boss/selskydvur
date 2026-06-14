import { AdminOnly } from "@/components/admin/AdminOnly";
import { ReservationsPanel } from "@/components/admin/ReservationsPanel";

export default function AdminReservationsPage() {
  return (
    <AdminOnly>
      <ReservationsPanel />
    </AdminOnly>
  );
}
