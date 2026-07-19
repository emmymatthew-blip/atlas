import type { EmbeddingVector } from "@/features/ai/types/ai";

export const EMBEDDING_DIMENSIONS = 384;
export const LOCAL_EMBEDDING_MODEL = "local-hash-v1";
export const OPENAI_EMBEDDING_MODEL = "text-embedding-3-small";

export function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

/** Deterministic bag-of-tokens hash embedding — works offline without API keys. */
export function localEmbed(text: string, dimensions = EMBEDDING_DIMENSIONS): EmbeddingVector {
  const vector = new Array<number>(dimensions).fill(0);
  const tokens = tokenize(text);
  if (tokens.length === 0) return vector;

  for (const token of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < token.length; i += 1) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const index = Math.abs(hash) % dimensions;
    const sign = hash & 1 ? 1 : -1;
    vector[index] += sign;
  }

  return l2Normalize(vector);
}

export function l2Normalize(vector: EmbeddingVector): EmbeddingVector {
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (norm === 0) return vector;
  return vector.map((v) => v / norm);
}

export function cosineSimilarity(a: EmbeddingVector, b: EmbeddingVector): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  for (let i = 0; i < len; i += 1) {
    dot += a[i]! * b[i]!;
  }
  return clamp01((dot + 1) / 2);
}

export function asNumberArray(value: unknown): EmbeddingVector | null {
  if (!Array.isArray(value)) return null;
  if (!value.every((item) => typeof item === "number" && Number.isFinite(item))) {
    return null;
  }
  return value as number[];
}

export function vectorToPgLiteral(vector: EmbeddingVector): string {
  return `[${vector.join(",")}]`;
}
