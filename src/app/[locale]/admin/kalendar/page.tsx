import { Need } from "@/components/admin/AdminUi";
import { CalendarPanel } from "@/components/admin/CalendarPanel";

export default function Page() {
  return (
    <Need permission="calendar">
      <CalendarPanel />
    </Need>
  );
}
