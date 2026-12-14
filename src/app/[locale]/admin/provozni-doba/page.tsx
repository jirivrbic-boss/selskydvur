import { Need } from "@/components/admin/AdminUi";
import { HoursPanel } from "@/components/admin/HoursPanel";

export default function Page() {
  return (
    <Need permission="hours">
      <HoursPanel />
    </Need>
  );
}
