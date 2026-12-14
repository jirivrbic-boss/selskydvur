import { Need } from "@/components/admin/AdminUi";
import { NewsPanel } from "@/components/admin/NewsPanel";

export default function Page() {
  return (
    <Need permission="news">
      <NewsPanel />
    </Need>
  );
}
