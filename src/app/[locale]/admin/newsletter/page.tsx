import { Need } from "@/components/admin/AdminUi";
import { NewsletterPanel } from "@/components/admin/NewsletterPanel";

export default function Page() {
  return (
    <Need permission="news">
      <NewsletterPanel />
    </Need>
  );
}
