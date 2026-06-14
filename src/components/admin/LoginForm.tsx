"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";

export function LoginForm() {
  const t = useTranslations("admin");
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn(email, password);
    } catch {
      setError(t("loginError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-wood-deep to-wood-dark px-4">
      <div className="w-full max-w-md rounded-2xl border border-wood-light/20 bg-cream p-8 shadow-2xl">
        <h1 className="font-serif text-2xl text-wood-deep">{t("loginTitle")}</h1>
        <p className="mt-2 text-sm text-wood-dark/70">{t("loginSubtitle")}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-wood-dark">
              {t("email")}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-wood-dark">
              {t("password")}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="field-input"
            />
          </div>
          {error && <p className="rounded-lg bg-brick/10 p-3 text-sm text-brick">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? "…" : t("loginButton")}
          </button>
        </form>

        <Link href="/" className="mt-6 block text-center text-sm text-wood-dark/60 underline hover:text-wood-dark">
          {t("backToSite")}
        </Link>
      </div>
    </div>
  );
}
