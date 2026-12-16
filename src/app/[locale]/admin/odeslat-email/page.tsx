import { Need } from "@/components/admin/AdminUi";
import { SendMailPanel } from "@/components/admin/SendMailPanel";

export default function Page() {
  return (
    <Need permission="messages">
      <SendMailPanel />
    </Need>
  );
}
