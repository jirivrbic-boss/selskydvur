import { AdminOnly } from "@/components/admin/AdminOnly";
import { UsersPanel } from "@/components/admin/UsersPanel";

export default function AdminUsersPage() {
  return (
    <AdminOnly>
      <UsersPanel />
    </AdminOnly>
  );
}
