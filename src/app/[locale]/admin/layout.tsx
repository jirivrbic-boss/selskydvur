import { ReactNode } from "react";
import { AdminProviders } from "@/components/admin/AdminProviders";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminProviders>{children}</AdminProviders>;
}
