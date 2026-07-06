import { createServerFn } from "@tanstack/react-start";

// AI is opt-in and BYO-key. No provider key ships with this project.
// Set AI_API_KEY (and optionally AI_BASE_URL, AI_MODEL) in the server
// environment after generation. Requests are proxied server-side so the
// credential is never exposed to the browser.

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AiInput {
  messages: ChatMessage[];
  temperature?: number;
}

export const aiStatus = createServerFn({ method: "GET" }).handler(async () => {
  const configured = Boolean(process.env.AI_API_KEY);
  return {
    configured,
    model: process.env.AI_MODEL ?? "gpt-4o-mini",
  };
});

export const aiChat = createServerFn({ method: "POST" })
  .inputValidator((data: AiInput) => {
    if (!data || !Array.isArray(data.messages)) {
      throw new Error("messages array is required");
    }
    return data;
  })
  .handler(async ({ data }) => {
    const key = process.env.AI_API_KEY;
    if (!key) {
      return {
        ok: false as const,
        error:
          "AI is not configured. Set the AI_API_KEY environment variable on the server to enable the assistant.",
      };
    }
    const baseUrl =
      process.env.AI_BASE_URL ?? "https://api.openai.com/v1";
    const model = process.env.AI_MODEL ?? "gpt-4o-mini";
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model,
          messages: data.messages,
          temperature: data.temperature ?? 0.4,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return {
          ok: false as const,
          error: `Upstream error (${res.status}): ${text.slice(0, 400)}`,
        };
      }
      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = json.choices?.[0]?.message?.content ?? "";
      return { ok: true as const, content };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Unknown AI error",
      };
    }
  });