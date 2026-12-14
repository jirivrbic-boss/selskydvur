import { Need } from "@/components/admin/AdminUi";
import { AdminsPanel } from "@/components/admin/AdminsPanel";

export default function Page() {
  return (
    <Need permission="owner">
      <AdminsPanel />
    </Need>
  );
}
