import { db, hasServiceAccount } from "@/lib/server/admin";

/** Fotka nahraná v administraci. Adresa se nikdy nemění, takže ji prohlížeč i Vercel drží v mezipaměti napořád. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(id) || !hasServiceAccount()) return new Response("Not found", { status: 404 });
  const snap = await db().collection("photos").doc(id).get();
  const data = snap.get("data") as Buffer | undefined;
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": snap.get("type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
