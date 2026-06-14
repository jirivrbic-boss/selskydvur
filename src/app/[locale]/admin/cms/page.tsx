import { AdminOnly } from "@/components/admin/AdminOnly";
import { CmsPanel } from "@/components/admin/CmsPanel";

export default function AdminCmsPage() {
  return (
    <AdminOnly>
      <CmsPanel />
    </AdminOnly>
  );
}
