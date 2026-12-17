import { z } from "zod";
import { ApiError, countLimit, handler, rateLimit } from "@/lib/server/admin";
import { chatStream, chatSystemPrompt, hasAi } from "@/lib/server/agents";
import { geminiStream, hasGemini } from "@/lib/server/gemini";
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
  if (!hasGemini() && !hasAi()) throw new ApiError(503, "not-configured");
  await rateLimit(request, "chat", 30, 60);
  await countLimit("chat-total", 500, 24 * 60);

  const encoder = new TextEncoder();
  // Bezplatné Gemini má přednost. Chyba (i vyčerpaný limit) přeruší odpověď a chat nabídne telefon.
  if (hasGemini()) {
    const chunks = geminiStream(await chatSystemPrompt(parsed.data.locale), parsed.data.messages);
    const first = await chunks.next();
    if (first.done) throw new ApiError(502, "empty");
    return new Response(
      new ReadableStream({
        async start(controller) {
          try {
            controller.enqueue(encoder.encode(first.value));
            for await (const text of chunks) controller.enqueue(encoder.encode(text));
            controller.close();
          } catch (error) {
            console.error(error);
            controller.error(error);
          }
        },
        cancel: () => void chunks.return(undefined),
      }),
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }

  const stream = await chatStream(parsed.data.messages, parsed.data.locale);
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
