"use client";

import { ReactNode, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { LoginForm } from "@/components/admin/LoginForm";

function AuthMessage({
  title,
  hint,
  backLabel,
  onSignOut,
  signOutLabel,
}: {
  title: string;
  hint?: string;
  backLabel: string;
  onSignOut: () => void;
  signOutLabel: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-wood-deep to-wood-dark px-4">
      <div className="paper-card w-full max-w-md text-center">
        <p className="text-wood-dark/80">{title}</p>
        {hint && <p className="mt-2 text-sm text-wood-dark/60">{hint}</p>}
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" onClick={onSignOut} className="btn-secondary">
            {signOutLabel}
          </button>
          <Link href="/" className="text-sm text-wood-dark/60 underline hover:text-wood-dark">
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const router = useRouter();
  const { loading, isStaff, profile, user, signOut } = useAuth();
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (loading) return;

    if (!user && !isLoginPage) {
      router.replace("/admin/login");
      return;
    }

    // Jen skutečný staff smí opustit login — jinak vzniká smyčka /admin ↔ /login
    if (user && isStaff && isLoginPage) {
      router.replace("/admin");
    }
  }, [loading, user, isStaff, isLoginPage, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-wood-light border-t-wood-dark" />
      </div>
    );
  }

  if (isLoginPage) {
    if (user && !isStaff) {
      return (
        <AuthMessage
          title={profile ? t("accessDenied") : t("noProfile")}
          hint={profile ? undefined : t("noProfileHint")}
          backLabel={t("backToSite")}
          onSignOut={() => signOut()}
          signOutLabel={t("logout")}
        />
      );
    }
    if (!user) {
      return <LoginForm />;
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-wood-light border-t-wood-dark" />
      </div>
    );
  }

  if (!user || !isStaff) {
    return (
      <AuthMessage
        title={t("accessDenied")}
        backLabel={t("backToSite")}
        onSignOut={() => signOut()}
        signOutLabel={t("logout")}
      />
    );
  }

  if (!profile) {
    return (
      <AuthMessage
        title={t("noProfile")}
        hint={t("noProfileHint")}
        backLabel={t("backToSite")}
        onSignOut={() => signOut()}
        signOutLabel={t("logout")}
      />
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
