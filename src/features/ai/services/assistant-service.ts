import { prisma } from "@/lib/prisma";
import { understandQuery } from "@/features/ai/utils/query-understanding";
import { embedText, completeText } from "@/features/ai/services/provider";
import { semanticDiscoveryIds } from "@/features/ai/services/embedding-service";
import type {
  AssistantRequest,
  AssistantResponse,
} from "@/features/ai/types/ai";
import { trackServerEvent } from "@/features/analytics/server";

/**
 * Atlas Discovery Assistant foundation.
 * Understands natural language intent and returns relevant discoveries.
 */
export async function runDiscoveryAssistant(
  input: AssistantRequest,
): Promise<AssistantResponse> {
  const understanding = understandQuery(input.message);
  const limit = Math.min(Math.max(input.limit ?? 8, 1), 20);

  const embedded = await embedText(
    [input.message, ...understanding.expandedTerms].join(" "),
  );
  const semantic = await semanticDiscoveryIds(embedded.vector, 40);
  const semanticIds = semantic.map((row) => row.id);
  const similarity = new Map(semantic.map((row) => [row.id, row.similarity]));

  const discoveries = await prisma.discovery.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      ...(input.locationId ? { locationId: input.locationId } : {}),
      ...(semanticIds.length
        ? { id: { in: semanticIds } }
        : {
            OR: [
              {
                title: {
                  contains: understanding.keywords[0] ?? input.message.slice(0, 20),
                  mode: "insensitive",
                },
              },
              {
                category: {
                  is: {
                    slug: { in: understanding.categories },
                  },
                },
              },
              ...(understanding.timeHint === "weekend"
                ? [{ type: "EVENT" as const }]
                : []),
            ],
          }),
    },
    select: {
      id: true,
      title: true,
      type: true,
      category: { select: { slug: true } },
      price: true,
      startsAt: true,
    },
    take: 60,
  });

  const scored = discoveries
    .map((item) => {
      let score = similarity.get(item.id) ?? 0.2;
      if (
        item.category?.slug &&
        understanding.categories.includes(item.category.slug)
      ) {
        score += 0.15;
      }
      if (understanding.timeHint === "weekend" && item.type === "EVENT") {
        score += 0.2;
      }
      if (understanding.budgetHint === "cheap" && item.price != null) {
        const price = Number(item.price);
        if (price > 0 && price < 5000) score += 0.1;
      }
      return {
        id: item.id,
        title: item.title,
        type: item.type,
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const localReply = buildLocalReply(understanding, scored.length);
  const aiReply = await completeText(
    `User asked: "${input.message}". Intent: ${understanding.intent}. Time: ${understanding.timeHint}. Write one short helpful reply (max 2 sentences) introducing ${scored.length} local discoveries.`,
  );

  const response: AssistantResponse = {
    reply: aiReply ?? localReply,
    understanding,
    discoveries: scored,
    provider: aiReply ? "openai" : "local",
  };

  void trackServerEvent({
    event: "assistant_used",
    distinctId: input.userId ?? undefined,
    properties: {
      query_length: input.message.length,
      result_count: scored.length,
      source: "assistant",
    },
  });

  return response;
}

function buildLocalReply(
  understanding: ReturnType<typeof understandQuery>,
  count: number,
) {
  const when =
    understanding.timeHint === "weekend"
      ? "this weekend"
      : understanding.timeHint === "tonight"
        ? "tonight"
        : "nearby";
  if (count === 0) {
    return `I couldn't find a strong match yet for ${understanding.intent} ${when}. Try a shorter search or browse Discover.`;
  }
  return `Here are ${count} discoveries that match ${understanding.intent} ${when}. Tap any card to explore or contact on WhatsApp.`;
}
