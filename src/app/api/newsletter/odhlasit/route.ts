import { NextResponse } from "next/server";
import { ApiError, handler } from "@/lib/server/admin";
import { unsubscribe } from "@/lib/server/newsletter";

/** Odhlášení jedním kliknutím přímo ve schránce (hlavička List-Unsubscribe-Post). */
export const POST = handler(async (request) => {
  const token = new URL(request.url).searchParams.get("t");
  if (!token) throw new ApiError(400, "invalid");
  await unsubscribe(token);
  return NextResponse.json({ ok: true });
});
