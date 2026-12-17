import "server-only";

/**
 * Chat přes bezplatnou verzi Google Gemini. Při vyčerpaném denním limitu Google vrátí chybu
 * a chat hostovi nabídne telefon.
 */
export const hasGemini = () => Boolean(process.env.GEMINI_API_KEY);

const model = () => process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export async function* geminiStream(system: string, turns: { role: "user" | "assistant"; content: string }[]) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model())}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
        generationConfig: { maxOutputTokens: 800, temperature: 0.4 },
      }),
      signal: AbortSignal.timeout(50_000),
    }
  );
  if (!response.ok || !response.body) {
    // 429 = došel bezplatný limit, 400/403 = špatný klíč
    throw new Error(`Gemini ${response.status}: ${(await response.text().catch(() => "")).slice(0, 300)}`);
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let finish = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";
    for (const event of events) {
      const data = event
        .split(/\r?\n/)
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("");
      if (!data) continue;
      const chunk = JSON.parse(data) as {
        candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
        promptFeedback?: { blockReason?: string };
      };
      if (chunk.promptFeedback?.blockReason) throw new Error(`Gemini zablokoval dotaz: ${chunk.promptFeedback.blockReason}`);
      const candidate = chunk.candidates?.[0];
      finish = candidate?.finishReason ?? finish;
      for (const part of candidate?.content?.parts ?? []) if (part.text && !part.thought) yield part.text;
    }
  }
  if (finish && !["STOP", "MAX_TOKENS"].includes(finish)) throw new Error(`Gemini skončil: ${finish}`);
}
