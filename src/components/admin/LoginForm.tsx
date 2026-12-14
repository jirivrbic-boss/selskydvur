"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { FirebaseError } from "firebase/app";
import { Link } from "@/i18n/routing";
import { useAuth } from "@/contexts/AuthContext";
import { decorativeAssets } from "@/lib/assets";

const errors: Record<string, string> = {
  "auth/network-request-failed": "Nejde se připojit. Zkontrolujte internet a zkuste to znovu.",
  "auth/too-many-requests": "Příliš mnoho pokusů. Počkejte pár minut, nebo si nechte poslat odkaz na nové heslo.",
};

export function LoginForm() {
  const { signIn, resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function attempt(action: () => Promise<unknown>, fallback: string) {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await action();
      return true;
    } catch (err) {
      setError(errors[err instanceof FirebaseError ? err.code : ""] ?? fallback);
      return false;
    } finally {
      setLoading(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void attempt(() => signIn(email, password), "E-mail nebo heslo nesedí.");
  }

  async function forgot() {
    if (!email) return setError("Nejdřív vyplňte e-mail, na který má odkaz přijít.");
    if (await attempt(() => resetPassword(email), "Odkaz se nepodařilo poslat. Zkontrolujte e-mail.")) {
      setInfo("Pokud účet existuje, přijde na něj odkaz pro nové heslo. Podívejte se i do spamu.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ochre px-4 py-10">
      <div className="w-full max-w-md rounded-md bg-cream p-7 sm:p-9">
        <Image src={decorativeAssets.logo} alt="Selský dvůr" width={575} height={88} className="mb-8 h-8 w-auto" priority />
        <h1 className="text-3xl font-semibold">Administrace</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="field-label">E-mail</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" className="field-input" />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Heslo</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className="field-input" />
          </div>
          {error && <p role="alert" className="rounded-md bg-brick/10 p-3 font-semibold text-brick">{error}</p>}
          {info && <p role="status" className="rounded-md bg-forest/10 p-3 font-semibold text-forest">{info}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? "Přihlašuji…" : "Přihlásit se"}
          </button>
        </form>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <button type="button" onClick={forgot} disabled={loading} className="text-link cursor-pointer">Zapomenuté heslo</button>
          <Link href="/" className="text-link">Zpět na web</Link>
        </div>
      </div>
    </div>
  );
}
