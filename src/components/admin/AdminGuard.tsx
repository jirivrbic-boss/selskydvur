"use client";

import { useEffect, type ReactNode } from "react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { InboxProvider } from "@/components/admin/InboxContext";
import { Spinner } from "@/components/admin/AdminUi";
import { LoginForm } from "@/components/admin/LoginForm";

export function AdminGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, hasAccess, profileError, user, signOut } = useAuth();
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (loading) return;
    if (!user && !isLoginPage) router.replace("/admin/login");
    // Přihlašovací stránku smí opustit jen účet s přístupem, jinak vzniká smyčka /admin ↔ /login.
    if (user && hasAccess && isLoginPage) router.replace("/admin");
  }, [loading, user, hasAccess, isLoginPage, router]);

  if (isLoginPage && !user) return loading ? <Spinner /> : <LoginForm />;
  if (loading || !user || (hasAccess && isLoginPage)) return <Spinner />;

  if (!hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ochre px-4">
        <div className="paper-card w-full max-w-md text-center">
          <p className="text-lg font-semibold">
            {profileError ? "Účet se nepodařilo ověřit." : "Tento účet nemá do administrace přístup."}
          </p>
          <p className="mt-2 text-wood-dark">
            {profileError ? "Zkontrolujte připojení a obnovte stránku." : "Oprávnění přiděluje hlavní administrátor v části Správci."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button type="button" onClick={() => signOut()} className="btn-secondary">Odhlásit se</button>
            <Link href="/" className="text-link">Zpět na web</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <InboxProvider>
      <AdminShell>{children}</AdminShell>
    </InboxProvider>
  );
}
