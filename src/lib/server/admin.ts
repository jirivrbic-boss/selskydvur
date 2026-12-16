import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { permissions, type AppUser, type Permission } from "@/types/firestore";

/** Chyba, kterou smí vidět uživatel. Ostatní chyby končí jen v logu. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

/** Klíč servisního účtu vložený do proměnné FIREBASE_SERVICE_ACCOUNT (celý obsah JSON souboru). */
export function hasServiceAccount() {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);
}

function app() {
  const existing = getApps()[0];
  if (existing) return existing;
  if (!hasServiceAccount()) {
    console.error("Chybí FIREBASE_SERVICE_ACCOUNT, viz NASTAVENI.md");
    throw new ApiError(503, "not-configured");
  }
  // Klíč se často vloží i s uvozovkami z návodu; kvůli nim nemá web přestat fungovat.
  const key = process.env.FIREBASE_SERVICE_ACCOUNT!.trim().replace(/^'([\s\S]*)'$/, "$1");
  return initializeApp({ credential: cert(JSON.parse(key)) });
}

export const db = () => getFirestore(app());
export const auth = () => getAuth(app());

export interface AdminSession {
  uid: string;
  email: string;
  isOwner: boolean;
  can: (permission: Permission) => boolean;
}

export async function requireAdmin(request: Request, permission?: Permission | "owner"): Promise<AdminSession> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) throw new ApiError(401, "unauthenticated");
  const identity = await auth()
    // Druhý parametr odmítne i účet, který byl mezitím zablokovaný nebo změnil heslo.
    .verifyIdToken(token, true)
    .catch(() => {
      throw new ApiError(401, "unauthenticated");
    });

  const profile = (await db().collection("users").doc(identity.uid).get()).data() as AppUser | undefined;
  const bootstrap = process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL;
  // Samotná shoda adresy nestačí: kdyby účet zanikl, mohl by si ho na stejný e-mail založit kdokoliv.
  const isBootstrap = Boolean(bootstrap && identity.email === bootstrap && (profile || identity.email_verified));
  const isOwner = profile?.role === "owner" || isBootstrap;
  const granted = profile?.role === "admin" ? (profile.permissions ?? []) : [];
  const can = (p: Permission) => isOwner || granted.includes(p);

  const allowed = permission === "owner" ? isOwner : permission ? can(permission) : permissions.some(can);
  if (!allowed) throw new ApiError(403, "forbidden");
  return { uid: identity.uid, email: identity.email ?? "", isOwner, can };
}

const MAX_BODY = 500_000;

/** Cizí stránka nesmí posílat formuláře jménem návštěvníka a nikdo nesmí server zahltit obřím požadavkem. */
function checkRequest(request: Request, maxBody: number) {
  if (request.method === "GET") return;
  if (request.headers.get("sec-fetch-site") === "cross-site") throw new ApiError(403, "forbidden");
  if (Number(request.headers.get("content-length") ?? 0) > maxBody) throw new ApiError(413, "too-large");
}

/** Společné zpracování chyb pro všechny API routy. */
export function handler<Context = unknown>(
  fn: (request: Request, context: Context) => Promise<Response>,
  { maxBody = MAX_BODY }: { maxBody?: number } = {}
) {
  return async (request: Request, context: Context) => {
    try {
      checkRequest(request, maxBody);
      return await fn(request, context);
    } catch (error) {
      if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status });
      console.error(error);
      return NextResponse.json({ error: "server-error" }, { status: 500 });
    }
  };
}

/** Otisk s tajným klíčem, ze kterého nejde adresu zpětně dopočítat. */
const fingerprint = (value: string) =>
  createHmac("sha256", process.env.FIREBASE_SERVICE_ACCOUNT ?? "").update(value).digest("hex").slice(0, 24);

/** Ochrana veřejných formulářů a chatu. Adresa návštěvníka se ukládá jen jako otisk. */
export async function rateLimit(request: Request, name: string, max: number, windowMinutes: number) {
  // Na Vercelu tyto hlavičky nastavuje jeho síť, návštěvník je podvrhnout nemůže.
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0];
  await countLimit(`${name}-${fingerprint(ip?.trim() || "local")}`, max, windowMinutes);
}

/** Formulář posílá potvrzení na zadanou adresu; nikdo s ním nesmí zaplavit cizí schránku. */
export async function limitRecipient(email: string) {
  await countLimit(`mail-${fingerprint(email.toLowerCase())}`, 8, 24 * 60);
}

/** Smaže prošlá počítadla, aby se otisky adres nehromadily. */
export async function cleanLimits() {
  const old = await db().collection("limits").where("until", "<", Date.now()).limit(400).get();
  const batch = db().batch();
  old.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
}

/** Pevný strop, aby se náklady na AI nedaly vyhnat nahoru z mnoha adres. */
export async function countLimit(key: string, max: number, windowMinutes: number) {
  const ref = db().collection("limits").doc(key);
  const allowed = await db().runTransaction(async (tx) => {
    const saved = (await tx.get(ref)).data() as { count: number; until: number } | undefined;
    const now = Date.now();
    const active = saved && saved.until > now ? saved : { count: 0, until: now + windowMinutes * 60_000 };
    if (active.count >= max) return false;
    tx.set(ref, { count: active.count + 1, until: active.until });
    return true;
  });
  if (!allowed) throw new ApiError(429, "too-many-requests");
}
