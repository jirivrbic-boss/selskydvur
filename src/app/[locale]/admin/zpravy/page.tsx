import { Need } from "@/components/admin/AdminUi";
import { MessagesPanel } from "@/components/admin/MessagesPanel";

export default function Page() {
  return (
    <Need permission="messages">
      <MessagesPanel />
    </Need>
  );
}
