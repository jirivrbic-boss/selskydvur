import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, countLimit, handler, requireAdmin } from "@/lib/server/admin";
import { hasAi, rewrite, translate } from "@/lib/server/agents";

export const maxDuration = 60;

const schema = z.discriminatedUnion("task", [
  z.object({ task: z.literal("translate"), texts: z.record(z.string(), z.string().min(1).max(5000)) }),
  z.object({
    task: z.literal("rewrite"),
    body: z.string().min(1).max(10_000),
    instruction: z.string().trim().min(2).max(1000),
  }),
]);

export const POST = handler(async (request) => {
  await requireAdmin(request);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  if (!hasAi()) throw new ApiError(503, "ai-not-configured");
  await countLimit("ai-admin", 300, 24 * 60);
  if (parsed.data.task === "translate") return NextResponse.json({ texts: await translate(parsed.data.texts) });
  return NextResponse.json({ body: await rewrite(parsed.data.body, parsed.data.instruction) });
});
