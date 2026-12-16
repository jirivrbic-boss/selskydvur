import { Need } from "@/components/admin/AdminUi";
import { PagesPanel } from "@/components/admin/PagesPanel";

export default function Page() {
  return (
    <Need permission="texts">
      <PagesPanel />
    </Need>
  );
}
