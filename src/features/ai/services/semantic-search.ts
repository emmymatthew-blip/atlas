import { understandQuery } from "@/features/ai/utils/query-understanding";
import { embedText } from "@/features/ai/services/provider";
import { semanticDiscoveryIds } from "@/features/ai/services/embedding-service";
import { prisma } from "@/lib/prisma";
import { trackServerEvent } from "@/features/analytics/server";

/**
 * Hybrid semantic candidate expansion for search.
 * Returns extra discovery IDs + per-id semantic scores.
 * Safe no-op when embeddings are empty.
 */
export async function expandSearchWithSemantics(input: {
  query: string;
  userId?: string | null;
}): Promise<{
  ids: string[];
  semanticScores: Map<string, number>;
  understanding: ReturnType<typeof understandQuery>;
  usedAi: boolean;
}> {
  const understanding = understandQuery(input.query);
  if (!input.query.trim()) {
    return {
      ids: [],
      semanticScores: new Map(),
      understanding,
      usedAi: false,
    };
  }

  try {
    const embedded = await embedText(
      [input.query, ...understanding.expandedTerms].join(" "),
    );
    const semantic = await semanticDiscoveryIds(embedded.vector, 50);
    const semanticScores = new Map(
      semantic.map((row) => [row.id, row.similarity]),
    );

    // Also score against enrichment tags when embeddings are sparse.
    if (semantic.length < 5) {
      const enriched = await prisma.discoveryEnrichment.findMany({
        where: {
          OR: understanding.expandedTerms.slice(0, 8).map((term) => ({
            tags: { has: term },
          })),
        },
        take: 40,
        select: { discoveryId: true, tags: true, keywords: true },
      });
      for (const row of enriched) {
        const hit = understanding.expandedTerms.filter(
          (term) =>
            row.tags.includes(term) || row.keywords.includes(term),
        ).length;
        if (hit > 0) {
          const prior = semanticScores.get(row.discoveryId) ?? 0;
          semanticScores.set(
            row.discoveryId,
            Math.max(prior, Math.min(1, 0.35 + hit * 0.1)),
          );
        }
      }
    }

    if (semanticScores.size > 0) {
      void trackServerEvent({
        event: "ai_search_used",
        distinctId: input.userId ?? undefined,
        properties: {
          query_length: input.query.length,
          result_count: semanticScores.size,
          source: "semantic_search",
        },
      });
    }

    return {
      ids: [...semanticScores.keys()],
      semanticScores,
      understanding,
      usedAi: semanticScores.size > 0,
    };
  } catch {
    return {
      ids: [],
      semanticScores: new Map(),
      understanding,
      usedAi: false,
    };
  }
}

export function semanticScoreForDiscovery(
  discoveryId: string,
  semanticScores: Map<string, number>,
): number {
  return semanticScores.get(discoveryId) ?? 0.15;
}
