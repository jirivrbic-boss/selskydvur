import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { ApiError, db, handler, requireAdmin } from "@/lib/server/admin";
import { PUBLIC_TAG } from "@/lib/server/firestore-rest";
import { MAX_PHOTO_BYTES, isSitePath, photoUrl, type Photo } from "@/lib/photos";

const swapsDoc = () => db().collection("settings").doc("images");

async function readSwaps() {
  return ((await swapsDoc().get()).get("values") ?? {}) as Record<string, string>;
}

/** Celou mapu přepisujeme najednou: klíče jsou cesty s tečkami a lomítky, které by Firestore jinak četl jako vnořená pole. */
async function writeSwaps(values: Record<string, string>) {
  await swapsDoc().set({ values });
  revalidateTag(PUBLIC_TAG);
}

function imageType(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const text = new TextDecoder().decode(bytes.slice(0, 12));
  if (text.startsWith("RIFF") && text.endsWith("WEBP")) return "image/webp";
  return null;
}

/** Nahrané fotky (bez samotných dat) a co je na webu vyměněné. */
export const GET = handler(async (request) => {
  await requireAdmin(request, "texts");
  const snap = await db().collection("photos").select("name", "width", "height", "createdAt").orderBy("createdAt", "desc").get();
  const photos: Photo[] = snap.docs.map((d) => ({
    id: d.id,
    name: d.get("name") ?? "",
    width: d.get("width") ?? 0,
    height: d.get("height") ?? 0,
    url: photoUrl(d.id),
  }));
  return NextResponse.json({ photos, swaps: await readSwaps() });
});

const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("delete"), id: z.string().regex(/^[A-Za-z0-9]{10,40}$/) }),
  z.object({
    action: z.literal("swap"),
    // Původní obrázek → nový, null vrátí původní.
    changes: z.record(z.string().refine(isSitePath), z.string().refine(isSitePath).nullable()),
  }),
]);

export const POST = handler(
  async (request) => {
    await requireAdmin(request, "texts");

    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof Blob) || file.size === 0) throw new ApiError(400, "invalid");
      if (file.size > MAX_PHOTO_BYTES) throw new ApiError(413, "too-large");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = imageType(bytes);
      if (!type) throw new ApiError(400, "not-image");
      const size = (key: string) => Math.max(0, Math.min(10000, Math.round(Number(form.get(key)) || 0)));
      const name = String(form.get("name") ?? "").replace(/[\u0000-\u001f]/g, "").slice(0, 120) || "Fotka";
      const ref = db().collection("photos").doc();
      await ref.set({ name, type, width: size("width"), height: size("height"), bytes: file.size, data: Buffer.from(bytes), createdAt: FieldValue.serverTimestamp() });
      const photo: Photo = { id: ref.id, name, width: size("width"), height: size("height"), url: photoUrl(ref.id) };
      return NextResponse.json({ photo });
    }

    const input = action.safeParse(await request.json().catch(() => null));
    if (!input.success) throw new ApiError(400, "invalid");
    const swaps = await readSwaps();

    if (input.data.action === "delete") {
      const url = photoUrl(input.data.id);
      await db().collection("photos").doc(input.data.id).delete();
      // Kde smazaná fotka visela, vrátí se původní obrázek.
      await writeSwaps(Object.fromEntries(Object.entries(swaps).filter(([, value]) => value !== url)));
      return NextResponse.json({ ok: true });
    }

    for (const [original, replacement] of Object.entries(input.data.changes)) {
      if (!replacement || replacement === original) delete swaps[original];
      else swaps[original] = replacement;
    }
    await writeSwaps(swaps);
    return NextResponse.json({ ok: true, swaps });
  },
  { maxBody: 1_000_000 }
);
