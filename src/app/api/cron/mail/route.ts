import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ApiError, cleanLimits, handler } from "@/lib/server/admin";
import { syncMail } from "@/lib/server/inbox";

export const maxDuration = 60;

const digest = (text: string) => createHash("sha256").update(text).digest();

export const GET = handler(async (request) => {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) throw new ApiError(401, "unauthenticated");
  await cleanLimits();
  return NextResponse.json(await syncMail(1));
});
