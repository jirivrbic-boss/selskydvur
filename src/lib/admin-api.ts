import { getFirebaseAuth } from "@/lib/firebase";
import { postJson, SendError } from "@/lib/post";

async function authHeader() {
  const token = await getFirebaseAuth().currentUser?.getIdToken();
  return { Authorization: `Bearer ${token ?? ""}` };
}

/** Volání serverové části administrace: rezervace, e-maily, AI, správci. */
export async function adminPost<T = { ok: boolean; mailed?: boolean | null }>(path: string, body: unknown = {}) {
  return postJson<T>(`/api/admin/${path}`, body, await authHeader());
}

async function readResponse<T>(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new SendError(data.error ?? "server-error");
  return data as T;
}

export async function adminGet<T>(path: string) {
  return readResponse<T>(await fetch(`/api/admin/${path}`, { headers: await authHeader() }));
}

/** Nahrání souboru, třeba fotky. */
export async function adminUpload<T>(path: string, form: FormData) {
  return readResponse<T>(await fetch(`/api/admin/${path}`, { method: "POST", headers: await authHeader(), body: form }));
}

export interface ServerStatus {
  database: boolean;
  mail: boolean;
  ai: boolean;
}

export async function fetchStatus(): Promise<ServerStatus> {
  const res = await fetch("/api/admin/status", { headers: await authHeader() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Promítne uloženou změnu na web hned. Když se to nepovede, projeví se sama do minuty. */
export function refreshWeb() {
  return adminPost("revalidate").catch(() => undefined);
}

const messages: Record<string, string> = {
  "not-configured": "Server ještě není propojený s databází. Dokončete nastavení podle návodu NASTAVENI.md.",
  unauthenticated: "Přihlášení vypršelo. Odhlaste se a přihlaste znovu.",
  forbidden: "Na tuto změnu nemáte oprávnění.",
  "permission-denied": "Databáze změnu odmítla. Chybí vám oprávnění, nebo ještě nejsou zveřejněná nová pravidla databáze.",
  invalid: "Některý údaj chybí nebo není správně. Zkontrolujte termín, počty a kontakt.",
  "not-found": "Záznam už neexistuje, možná ho mezitím někdo smazal.",
  "mail-failed": "E-mail se nepodařilo odeslat, zpráva zůstala mezi čekajícími. Zkontrolujte nastavení pošty.",
  "ai-failed": "AI teď odpověď nepřipravila. Zkuste to za chvíli, nebo ji napište sami.",
  "ai-not-configured": "AI ještě není zapojená, chybí klíč ANTHROPIC_API_KEY.",
  "too-many-requests": "Denní strop pro AI je vyčerpaný, zítra se obnoví.",
  "email-exists": "Účet s tímto e-mailem už existuje.",
  "own-account": "Vlastní účet si nemůžete změnit ani smazat.",
  "too-large": "Soubor je příliš velký.",
  "not-image": "Tohle není fotka. Nahrajte JPG, PNG nebo WebP.",
};

export function errorText(error: unknown) {
  const code = error instanceof SendError ? error.message : String((error as { code?: string })?.code ?? "");
  return messages[code] ?? "Nepodařilo se to. Zkontrolujte připojení a zkuste to znovu.";
}
