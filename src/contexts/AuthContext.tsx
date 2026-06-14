"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase";
import type { AppUser, UserRole } from "@/types/firestore";

interface AuthContextValue {
  user: User | null;
  profile: AppUser | null;
  role: UserRole | null;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchProfile(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(getFirebaseDb(), "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    email: (data.email as string) ?? "",
    displayName: data.displayName as string | undefined,
    role: data.role as UserRole,
    createdAt: data.createdAt,
  };
}

async function ensureProfile(firebaseUser: User): Promise<AppUser | null> {
  const existing = await fetchProfile(firebaseUser.uid);
  if (existing) return existing;

  const defaultEmail = process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL;
  if (!defaultEmail || firebaseUser.email !== defaultEmail) {
    return null;
  }

  const profile = {
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || firebaseUser.email.split("@")[0],
    role: "admin" as const,
  };

  try {
    await setDoc(doc(getFirebaseDb(), "users", firebaseUser.uid), {
      ...profile,
      createdAt: serverTimestamp(),
    });
    return { uid: firebaseUser.uid, ...profile };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!getFirebaseAuth().currentUser) {
      setProfile(null);
      return;
    }
    const current = getFirebaseAuth().currentUser;
    if (!current) {
      setProfile(null);
      return;
    }
    const p = await ensureProfile(current);
    setProfile(p);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(getFirebaseAuth(), async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const p = await ensureProfile(firebaseUser);
        setProfile(p);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(getFirebaseAuth());
  }, []);

  const role = profile?.role ?? null;

  const value = useMemo(
    () => ({
      user,
      profile,
      role,
      loading,
      isAdmin: role === "admin",
      isStaff: role === "admin" || role === "employee",
      signIn,
      signOut,
      refreshProfile,
    }),
    [user, profile, role, loading, signIn, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
