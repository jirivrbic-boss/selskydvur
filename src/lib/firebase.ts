import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { browserLocalPersistence, indexedDBLocalPersistence, initializeAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

function hasValidConfig() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function ensureFirebase() {
  if (cachedApp && cachedAuth && cachedDb) {
    return { app: cachedApp, auth: cachedAuth, db: cachedDb };
  }
  if (!hasValidConfig()) {
    throw new Error("Firebase není nakonfigurovaný — chybí NEXT_PUBLIC_FIREBASE_* proměnné.");
  }
  cachedApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  // Přihlašuje se jen e-mailem a heslem, proto bez skriptů Googlu pro přihlašovací okna.
  cachedAuth = initializeAuth(cachedApp, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  cachedDb = getFirestore(cachedApp);
  return { app: cachedApp, auth: cachedAuth, db: cachedDb };
}

/** Lazy init — nevolat při SSR/buildu bez env (pouze v browseru / API routes). */
export function getFirebaseApp(): FirebaseApp {
  return ensureFirebase().app;
}

export function getFirebaseAuth(): Auth {
  return ensureFirebase().auth;
}

export function getFirebaseDb(): Firestore {
  return ensureFirebase().db;
}
