"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase";
import { permissions, type AppUser, type Permission } from "@/types/firestore";

interface AuthContextValue {
  user: User | null;
  profile: AppUser | null;
  loading: boolean;
  profileError: boolean;
  isOwner: boolean;
  /** Má přístup alespoň do jedné části administrace. */
  hasAccess: boolean;
  can: (permission: Permission) => boolean;
  signIn: (email: string, password: string) => Promise<unknown>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const isBootstrapOwner = (user: User | null) =>
  Boolean(user?.email && user.email === process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL);

async function loadProfile(user: User): Promise<AppUser | null> {
  const ref = doc(getFirebaseDb(), "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return { uid: user.uid, ...(snap.data() as Omit<AppUser, "uid">) };
  if (!isBootstrapOwner(user)) return null;

  const profile = { email: user.email!, displayName: user.displayName || user.email!.split("@")[0], role: "owner" };
  await setDoc(ref, { ...profile, createdAt: serverTimestamp() }).catch(console.error);
  return { uid: user.uid, ...profile };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(getFirebaseAuth(), async (next) => {
        // Dokud není načtený profil, nesmí se po přihlášení ukázat „nemáte přístup“.
        setLoading(true);
        setProfileError(false);
        setUser(next);
        try {
          setProfile(next ? await loadProfile(next) : null);
        } catch (error) {
          console.error(error);
          setProfile(null);
          setProfileError(true);
        } finally {
          setLoading(false);
        }
      }),
    []
  );

  const value = useMemo(() => {
    const isOwner = Boolean(profile && (profile.role === "owner" || isBootstrapOwner(user)));
    const granted = profile?.role === "admin" ? (profile.permissions ?? []) : [];
    const can = (permission: Permission) => isOwner || granted.includes(permission);
    return {
      user,
      profile,
      loading,
      profileError,
      isOwner,
      can,
      hasAccess: permissions.some(can),
      signIn: (email: string, password: string) => signInWithEmailAndPassword(getFirebaseAuth(), email, password),
      resetPassword: (email: string) => sendPasswordResetEmail(getFirebaseAuth(), email),
      signOut: () => firebaseSignOut(getFirebaseAuth()),
    };
  }, [user, profile, loading, profileError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
