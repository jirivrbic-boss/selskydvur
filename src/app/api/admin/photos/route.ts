import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, db, handler, requireAdmin } from "@/lib/server/admin";
import { PUBLIC_TAG } from "@/lib/server/firestore-rest";
import { isSitePath } from "@/lib/photos";

// Původní obrázek → nový, null vrátí původní. Samotné fotky jsou ve složce webu, tady je jen, co kde visí.
const input = z.object({ changes: z.record(z.string().refine(isSitePath), z.string().refine(isSitePath).nullable()) });

export const POST = handler(async (request) => {
  await requireAdmin(request, "texts");
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");

  const doc = db().collection("settings").doc("images");
  const swaps = ((await doc.get()).get("values") ?? {}) as Record<string, string>;
  for (const [original, replacement] of Object.entries(parsed.data.changes)) {
    if (!replacement || replacement === original) delete swaps[original];
    else swaps[original] = replacement;
  }
  // Celou mapu zapisujeme najednou: klíče jsou cesty s tečkami, které by Firestore jinak četl jako vnořená pole.
  await doc.set({ values: swaps });
  revalidateTag(PUBLIC_TAG);
  return NextResponse.json({ ok: true });
});
