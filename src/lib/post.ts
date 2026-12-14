/** Odeslání formuláře na vlastní API. Chyba nese kód, podle kterého se vybere hláška. */
export class SendError extends Error {}

export async function postJson<T = { ok: boolean }>(url: string, body: unknown, headers: HeadersInit = {}): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new SendError(data.error ?? "server-error");
  return data as T;
}
