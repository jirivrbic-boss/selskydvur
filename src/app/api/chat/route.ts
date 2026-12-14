import { z } from "zod";
import { ApiError, countLimit, handler, rateLimit } from "@/lib/server/admin";
import { chatStream, hasAi } from "@/lib/server/agents";
import { localeSchema } from "@/lib/server/reservations";

export const maxDuration = 60;

const schema = z.object({
  locale: localeSchema,
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(3000) }))
    .min(1)
    .max(24)
    .refine((m) => m[0].role === "user" && m.at(-1)!.role === "user" && m.at(-1)!.content.length <= 1000),
});

export const POST = handler(async (request) => {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  if (!hasAi()) throw new ApiError(503, "not-configured");
  await rateLimit(request, "chat", 30, 60);
  await countLimit("chat-total", 500, 24 * 60);

  const stream = await chatStream(parsed.data.messages, parsed.data.locale);
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      async start(controller) {
        try {
          let sent = false;
          for await (const event of stream) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              sent = true;
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          const final = await stream.finalMessage();
          if (!sent || final.stop_reason === "refusal") throw new Error(`Chat skončil: ${final.stop_reason}`);
          controller.close();
        } catch (error) {
          console.error(error);
          // Přerušený proud pozná prohlížeč jako chybu a nabídne telefon.
          controller.error(error);
        }
      },
      cancel: () => stream.abort(),
    }),
    { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }
  );
});
