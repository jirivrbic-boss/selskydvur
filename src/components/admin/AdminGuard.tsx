"use client";

import { useEffect, type ReactNode } from "react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { InboxProvider } from "@/components/admin/InboxContext";
import { Spinner } from "@/components/admin/AdminUi";
import { LoginForm } from "@/components/admin/LoginForm";

const IDLE_LIMIT = 8 * 60 * 60 * 1000;
const ACTIVITY_KEY = "admin-activity";

/** Po 8 hodinách bez práce odhlásí, aby zapomenutý počítač nebo ztracený mobil nezůstal otevřený. */
function useIdleSignOut(signedIn: boolean, signOut: () => Promise<void>) {
  useEffect(() => {
    if (!signedIn) return;
    const last = Number(localStorage.getItem(ACTIVITY_KEY) ?? 0);
    if (last && Date.now() - last > IDLE_LIMIT) {
      localStorage.removeItem(ACTIVITY_KEY);
      void signOut();
      return;
    }
    let lastWrite = 0;
    const touch = () => {
      if (Date.now() - lastWrite < 60_000) return;
      lastWrite = Date.now();
      localStorage.setItem(ACTIVITY_KEY, String(lastWrite));
    };
    touch();
    const check = window.setInterval(() => {
      const seen = Number(localStorage.getItem(ACTIVITY_KEY) ?? Date.now());
      if (Date.now() - seen > IDLE_LIMIT) {
        localStorage.removeItem(ACTIVITY_KEY);
        void signOut();
      }
    }, 5 * 60_000);
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((name) => window.addEventListener(name, touch, { passive: true }));
    return () => {
      window.clearInterval(check);
      events.forEach((name) => window.removeEventListener(name, touch));
    };
  }, [signedIn, signOut]);
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, hasAccess, profileError, user, signOut } = useAuth();
  const isLoginPage = pathname === "/admin/login";
  useIdleSignOut(Boolean(user), signOut);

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
