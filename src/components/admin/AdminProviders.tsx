"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { ToastProvider } from "@/components/admin/Toast";

export function AdminProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <AdminGuard>{children}</AdminGuard>
      </ToastProvider>
    </AuthProvider>
  );
}
