import { Need } from "@/components/admin/AdminUi";
import { PricesPanel } from "@/components/admin/PricesPanel";

export default function Page() {
  return (
    <Need permission="prices">
      <PricesPanel />
    </Need>
  );
}
