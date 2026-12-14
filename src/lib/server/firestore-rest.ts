import "server-only";

type Value = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  mapValue?: { fields?: Record<string, Value> };
  arrayValue?: { values?: Value[] };
};
type Document = { name: string; fields?: Record<string, Value> };

export const PUBLIC_TAG = "public-data";

export function decode(value: Value): unknown {
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.integerValue !== undefined) return Number(value.integerValue);
  if (value.doubleValue !== undefined) return value.doubleValue;
  if (value.booleanValue !== undefined) return value.booleanValue;
  if (value.timestampValue !== undefined) return value.timestampValue;
  if (value.mapValue) return decodeFields(value.mapValue.fields);
  if (value.arrayValue) return (value.arrayValue.values ?? []).map(decode);
  return null;
}

function decodeFields(fields: Record<string, Value> = {}) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
}

let rulesWarningShown = false;

/** Bez zveřejněných pravidel databáze web běží na výchozích údajích; stačí to oznámit jednou. */
function warnAboutRules() {
  if (rulesWarningShown) return;
  rulesWarningShown = true;
  console.warn("Firestore odmítá čtení (403): zveřejněte firestore.rules podle NASTAVENI.md. Web zatím ukazuje výchozí údaje.");
}

async function request(path: string, body?: unknown) {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return null;
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents${path}?key=${apiKey}`,
    {
      method: body ? "POST" : "GET",
      body: body ? JSON.stringify(body) : undefined,
      next: { revalidate: 60, tags: [PUBLIC_TAG] },
      signal: AbortSignal.timeout(5000),
    }
  );
  if (res.status === 404) return null;
  if (res.status === 403) {
    warnAboutRules();
    return null;
  }
  if (!res.ok) throw new Error(`Firestore ${path}: HTTP ${res.status}`);
  return res.json();
}

/**
 * Veřejná data se čtou přes REST bez přihlášení, takže platí stejná pravidla
 * jako pro návštěvníka a stránky nepotřebují Firebase SDK.
 */
export async function fetchDoc<T>(path: string): Promise<T | null> {
  try {
    const data = (await request(`/${path}`)) as Document | null;
    return data ? (decodeFields(data.fields) as T) : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function fetchList<T>(
  collectionId: string,
  filter?: { field: string; op: "EQUAL" | "GREATER_THAN_OR_EQUAL"; value: string | boolean }
): Promise<(T & { id: string })[]> {
  try {
    const rows = (await request(":runQuery", {
      structuredQuery: {
        from: [{ collectionId }],
        limit: 2000,
        ...(filter && {
          where: {
            fieldFilter: {
              field: { fieldPath: filter.field },
              op: filter.op,
              value: typeof filter.value === "boolean" ? { booleanValue: filter.value } : { stringValue: filter.value },
            },
          },
        }),
      },
    })) as { document?: Document }[] | null;
    return (rows ?? []).flatMap(({ document }) =>
      document ? [{ id: document.name.split("/").pop()!, ...(decodeFields(document.fields) as T) }] : []
    );
  } catch (error) {
    console.error(error);
    return [];
  }
}
