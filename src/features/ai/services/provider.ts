import type { AiProviderMode, EmbeddingVector } from "@/features/ai/types/ai";
import {
  EMBEDDING_DIMENSIONS,
  LOCAL_EMBEDDING_MODEL,
  OPENAI_EMBEDDING_MODEL,
  localEmbed,
} from "@/features/ai/utils/vector";

export function getAiProviderMode(): AiProviderMode {
  return process.env.OPENAI_API_KEY ? "openai" : "local";
}

export function isAiConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

/**
 * Embed text. Uses OpenAI when configured; otherwise local deterministic vectors.
 * Never throws to callers — falls back to local on provider failure.
 */
export async function embedText(text: string): Promise<{
  vector: EmbeddingVector;
  model: string;
  dimensions: number;
  provider: AiProviderMode;
}> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return {
      vector: localEmbed(text),
      model: LOCAL_EMBEDDING_MODEL,
      dimensions: EMBEDDING_DIMENSIONS,
      provider: "local",
    };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENAI_EMBEDDING_MODEL,
        input: text.slice(0, 8000),
        dimensions: EMBEDDING_DIMENSIONS,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI embeddings HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      data?: Array<{ embedding?: number[] }>;
    };
    const vector = payload.data?.[0]?.embedding;
    if (!vector?.length) {
      throw new Error("OpenAI embeddings empty");
    }

    return {
      vector,
      model: OPENAI_EMBEDDING_MODEL,
      dimensions: vector.length,
      provider: "openai",
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[atlas:ai] embedding fallback", error);
    }
    return {
      vector: localEmbed(text),
      model: LOCAL_EMBEDDING_MODEL,
      dimensions: EMBEDDING_DIMENSIONS,
      provider: "local",
    };
  }
}

/**
 * Optional chat completion for business copy / assistant phrasing.
 * Returns null when unavailable so callers use local templates.
 */
export async function completeText(prompt: string): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini",
        temperature: 0.4,
        messages: [
          {
            role: "system",
            content:
              "You help Atlas, a discovery platform. Be concise, practical, and discovery-focused. Avoid personal data.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return payload.choices?.[0]?.message?.content?.trim() ?? null;
  } catch {
    return null;
  }
}
