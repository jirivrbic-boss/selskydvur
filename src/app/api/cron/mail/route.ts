import { NextResponse } from "next/server";
import { ApiError, handler } from "@/lib/server/admin";
import { syncMail } from "@/lib/server/inbox";

export const maxDuration = 60;

export const GET = handler(async (request) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) throw new ApiError(401, "unauthenticated");
  return NextResponse.json(await syncMail(1));
});
