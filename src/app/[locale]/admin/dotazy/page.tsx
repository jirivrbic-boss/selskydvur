import { Need } from "@/components/admin/AdminUi";
import { QuestionsPanel } from "@/components/admin/QuestionsPanel";

export default function Page() {
  return (
    <Need permission="faq">
      <QuestionsPanel />
    </Need>
  );
}
