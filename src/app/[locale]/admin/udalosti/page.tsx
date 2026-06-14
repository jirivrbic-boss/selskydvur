import { AdminOnly } from "@/components/admin/AdminOnly";
import { EventsPanel } from "@/components/admin/EventsPanel";

export default function AdminEventsPage() {
  return (
    <AdminOnly>
      <EventsPanel />
    </AdminOnly>
  );
}
