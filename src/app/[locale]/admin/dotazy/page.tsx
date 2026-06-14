import { AdminOnly } from "@/components/admin/AdminOnly";
import { InquiriesPanel } from "@/components/admin/InquiriesPanel";

export default function AdminInquiriesPage() {
  return (
    <AdminOnly>
      <InquiriesPanel />
    </AdminOnly>
  );
}
