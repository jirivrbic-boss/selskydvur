import { NextResponse } from "next/server";
import { z } from "zod";
import { handler, requireAdmin } from "@/lib/server/admin";
import { syncMail } from "@/lib/server/inbox";

export const maxDuration = 60;

/** Načtení pošty na tlačítko (hned) nebo na pozadí otevřené administrace (po dvou minutách). */
export const POST = handler(async (request) => {
  await requireAdmin(request, "messages");
  const { manual } = z.object({ manual: z.boolean().default(false) }).parse(await request.json().catch(() => ({})));
  return NextResponse.json(await syncMail(manual ? 0.2 : 2));
});
