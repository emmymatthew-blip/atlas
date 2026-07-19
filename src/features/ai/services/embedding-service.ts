import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { embedText } from "@/features/ai/services/provider";
import type { EmbeddingVector } from "@/features/ai/types/ai";
import {
  asNumberArray,
  cosineSimilarity,
  vectorToPgLiteral,
} from "@/features/ai/utils/vector";

function discoveryText(input: {
  title: string;
  description?: string | null;
  categoryName?: string | null;
  tags?: string[];
  keywords?: string[];
}) {
  return [
    input.title,
    input.description ?? "",
    input.categoryName ?? "",
    ...(input.tags ?? []),
    ...(input.keywords ?? []),
  ]
    .filter(Boolean)
    .join(" ");
}

export async function upsertContentEmbedding(input: {
  discoveryId: string;
  title: string;
  description?: string | null;
  categoryName?: string | null;
  tags?: string[];
  keywords?: string[];
}) {
  const embedded = await embedText(
    discoveryText({
      title: input.title,
      description: input.description,
      categoryName: input.categoryName,
      tags: input.tags,
      keywords: input.keywords,
    }),
  );

  const row = await prisma.contentEmbedding.upsert({
    where: { discoveryId: input.discoveryId },
    create: {
      discoveryId: input.discoveryId,
      model: embedded.model,
      dimensions: embedded.dimensions,
      vector: embedded.vector,
    },
    update: {
      model: embedded.model,
      dimensions: embedded.dimensions,
      vector: embedded.vector,
    },
  });

  // Best-effort sync to pgvector column when extension exists.
  try {
    const literal = vectorToPgLiteral(embedded.vector);
    await prisma.$executeRaw`
      UPDATE content_embeddings
      SET embedding = ${literal}::vector
      WHERE discovery_id = ${input.discoveryId}::uuid
    `;
  } catch {
    // pgvector may be unavailable locally — JSON vector still works.
  }

  return row;
}

export async function getContentEmbeddingVector(
  discoveryId: string,
): Promise<EmbeddingVector | null> {
  const row = await prisma.contentEmbedding.findUnique({
    where: { discoveryId },
  });
  return asNumberArray(row?.vector);
}

export async function getContentEmbeddingMap(
  discoveryIds: string[],
): Promise<Map<string, EmbeddingVector>> {
  if (discoveryIds.length === 0) return new Map();
  const rows = await prisma.contentEmbedding.findMany({
    where: { discoveryId: { in: discoveryIds } },
  });
  const map = new Map<string, EmbeddingVector>();
  for (const row of rows) {
    const vector = asNumberArray(row.vector);
    if (vector) map.set(row.discoveryId, vector);
  }
  return map;
}

export async function semanticDiscoveryIds(
  queryVector: EmbeddingVector,
  limit = 40,
): Promise<Array<{ id: string; similarity: number }>> {
  // Prefer pgvector when available.
  try {
    const literal = vectorToPgLiteral(queryVector);
    const rows = await prisma.$queryRaw<
      Array<{ discovery_id: string; similarity: number }>
    >`
      SELECT discovery_id,
             1 - (embedding <=> ${literal}::vector) AS similarity
      FROM content_embeddings
      WHERE embedding IS NOT NULL
      ORDER BY embedding <=> ${literal}::vector
      LIMIT ${limit}
    `;
    return rows.map((row) => ({
      id: row.discovery_id,
      similarity: Number(row.similarity),
    }));
  } catch {
    // Fall through to JSON cosine
  }

  const rows = await prisma.contentEmbedding.findMany({
    take: 200,
    orderBy: { updatedAt: "desc" },
  });

  return rows
    .map((row) => {
      const vector = asNumberArray(row.vector);
      if (!vector) return null;
      return {
        id: row.discoveryId,
        similarity: cosineSimilarity(queryVector, vector),
      };
    })
    .filter((row): row is { id: string; similarity: number } => row != null)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

export async function upsertUserEmbedding(input: {
  userId: string;
  preferenceText: string;
  preferences: Record<string, unknown>;
}) {
  const embedded = await embedText(input.preferenceText);
  return prisma.userEmbedding.upsert({
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      model: embedded.model,
      dimensions: embedded.dimensions,
      vector: embedded.vector,
      preferences: input.preferences as Prisma.InputJsonValue,
    },
    update: {
      model: embedded.model,
      dimensions: embedded.dimensions,
      vector: embedded.vector,
      preferences: input.preferences as Prisma.InputJsonValue,
    },
  });
}

export async function getUserEmbeddingVector(
  userId: string,
): Promise<EmbeddingVector | null> {
  const row = await prisma.userEmbedding.findUnique({ where: { userId } });
  return asNumberArray(row?.vector);
}
