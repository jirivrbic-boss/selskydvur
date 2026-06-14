"use client";

import { ReactNode, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";

export function AdminOnly({ children }: { children: ReactNode }) {
  const t = useTranslations("admin");
  const { isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.replace("/admin");
    }
  }, [loading, isAdmin, router]);

  if (loading || !isAdmin) {
    return <p className="text-wood-dark/60">{t("loading")}</p>;
  }

  return <>{children}</>;
}
