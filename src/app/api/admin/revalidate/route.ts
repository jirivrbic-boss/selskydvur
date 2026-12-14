import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { handler, requireAdmin } from "@/lib/server/admin";
import { PUBLIC_TAG } from "@/lib/server/firestore-rest";

/** Po uložení v administraci se změna ukáže na webu hned, ne až za minutu. */
export const POST = handler(async (request) => {
  await requireAdmin(request);
  revalidateTag(PUBLIC_TAG);
  return NextResponse.json({ ok: true });
});
