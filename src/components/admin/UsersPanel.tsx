"use client";

import { FormEvent, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { createAuthUser } from "@/lib/create-auth-user";
import type { AppUser, UserRole } from "@/types/firestore";

export function UsersPanel() {
  const t = useTranslations("admin");
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(getFirebaseDb(), "users"), orderBy("email")));
      setUsers(
        snap.docs.map((d) => ({
          uid: d.id,
          ...(d.data() as Omit<AppUser, "uid">),
        }))
      );
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const fd = new FormData(e.currentTarget);
    const email = fd.get("email") as string;
    const password = fd.get("password") as string;
    const displayName = (fd.get("displayName") as string) || email;
    const role = fd.get("role") as UserRole;

    try {
      const uid = await createAuthUser(email, password);
      await setDoc(doc(getFirebaseDb(), "users", uid), {
        email,
        displayName,
        role,
        createdAt: serverTimestamp(),
      });
      setSuccess(t("userCreated"));
      e.currentTarget.reset();
      load();
    } catch {
      setError(t("userCreateError"));
    }
  }

  async function changeRole(uid: string, role: UserRole) {
    await updateDoc(doc(getFirebaseDb(), "users", uid), { role });
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
  }

  async function remove(uid: string) {
    if (!confirm(t("confirmDeleteUser"))) return;
    await deleteDoc(doc(getFirebaseDb(), "users", uid));
    setUsers((prev) => prev.filter((u) => u.uid !== uid));
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="paper-card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-serif text-lg text-wood-deep">{t("newUser")}</h2>
        <input name="displayName" placeholder={t("displayName")} className="field-input" />
        <input name="email" type="email" required placeholder={t("email")} className="field-input" />
        <input name="password" type="password" required minLength={6} placeholder={t("password")} className="field-input" />
        <select name="role" required className="field-input">
          <option value="employee">{t("roleEmployee")}</option>
          <option value="admin">{t("roleAdmin")}</option>
        </select>
        {error && <p className="sm:col-span-2 text-sm text-brick">{error}</p>}
        {success && <p className="sm:col-span-2 text-sm text-forest">{success}</p>}
        <button type="submit" className="btn-primary sm:col-span-2">
          {t("createUser")}
        </button>
      </form>

      <div>
        <h2 className="mb-4 font-serif text-lg text-wood-deep">{t("usersList")}</h2>
        {loading ? (
          <p className="text-wood-dark/60">{t("loading")}</p>
        ) : users.length === 0 ? (
          <p className="text-wood-dark/60">{t("empty")}</p>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <div key={u.uid} className="paper-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-wood-deep">{u.displayName || u.email}</p>
                  <p className="text-sm text-wood-dark/60">{u.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.uid, e.target.value as UserRole)}
                    className="field-input py-1 text-sm"
                  >
                    <option value="employee">{t("roleEmployee")}</option>
                    <option value="admin">{t("roleAdmin")}</option>
                  </select>
                  <button type="button" onClick={() => remove(u.uid)} className="text-sm text-brick underline">
                    {t("delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
