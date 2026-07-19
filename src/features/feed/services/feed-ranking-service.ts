import type {
  FeedViewerContext,
  RankedDiscovery,
} from "@/features/feed/types/feed";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { cosineSimilarity } from "@/features/ai/utils/vector";
import type { EmbeddingVector } from "@/features/ai/types/ai";
import { isCommunityDiscoveryType } from "@/features/creator/utils/creator";

const DAY_MS = 1000 * 60 * 60 * 24;

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function freshnessScore(createdAt: Date) {
  const ageDays = (Date.now() - createdAt.getTime()) / DAY_MS;
  if (ageDays <= 1) return 1;
  if (ageDays <= 3) return 0.85;
  if (ageDays <= 7) return 0.65;
  if (ageDays <= 14) return 0.4;
  if (ageDays <= 30) return 0.2;
  return 0.05;
}

function qualityScore(
  discovery: DiscoveryWithRelations,
  aiQualityById?: Map<string, number>,
) {
  const aiQuality = aiQualityById?.get(discovery.id);
  if (aiQuality != null) return clamp(aiQuality);

  let score = 0.35;
  if (discovery.media.length > 0) score += 0.25;
  if (discovery.media.length > 1) score += 0.1;
  if ((discovery.description?.length ?? 0) > 40) score += 0.1;
  if (discovery.categoryId) score += 0.05;
  if (discovery.locationId || discovery.placeId) score += 0.05;
  if (discovery.whatsapp || discovery.business?.whatsapp) score += 0.05;
  if (discovery.business?.verified) score += 0.1;
  if (isCommunityDiscoveryType(discovery.type)) score += 0.05;
  return clamp(score);
}

function categoryScore(
  discovery: DiscoveryWithRelations,
  context: FeedViewerContext,
) {
  if (!discovery.category) return 0.15;

  const interestHit = context.interests.some((interest) => {
    const normalized = interest.toLowerCase();
    return (
      discovery.category!.name.toLowerCase().includes(normalized) ||
      discovery.category!.slug.toLowerCase().includes(normalized)
    );
  });

  if (interestHit) return 1;
  if (context.recentCategoryIds.includes(discovery.categoryId ?? "")) {
    return 0.55;
  }
  return 0.2;
}

function locationScore(
  discovery: DiscoveryWithRelations,
  context: FeedViewerContext,
) {
  if (context.locationId && discovery.locationId === context.locationId) {
    return 1;
  }
  if (
    discovery.locationId &&
    context.recentLocationIds.includes(discovery.locationId)
  ) {
    return 0.7;
  }
  if (
    context.city &&
    discovery.location?.city &&
    discovery.location.city.toLowerCase() === context.city.toLowerCase()
  ) {
    return 0.85;
  }
  if (discovery.locationId || discovery.placeId) return 0.25;
  return 0.1;
}

function aiRelevanceScore(
  discoveryId: string,
  userVector?: EmbeddingVector | null,
  contentVectors?: Map<string, EmbeddingVector>,
) {
  if (!userVector || !contentVectors) return 0.25;
  const content = contentVectors.get(discoveryId);
  if (!content) return 0.2;
  return cosineSimilarity(userVector, content);
}

function creatorTrustScore(
  discovery: DiscoveryWithRelations,
  context: FeedViewerContext,
  reputationByCreator?: Map<string, number>,
) {
  let score = 0.2;
  const reputation = reputationByCreator?.get(discovery.creatorId);
  if (reputation != null) {
    score = clamp(reputation / 100);
  }
  if (context.followedCreatorIds.includes(discovery.creatorId)) {
    score = clamp(score + 0.35);
  }
  const profile = discovery.creator?.profile as
    | { localExpert?: boolean; creatorStatus?: string }
    | null
    | undefined;
  if (profile?.localExpert) score = clamp(score + 0.15);
  if (profile?.creatorStatus === "ACTIVE") score = clamp(score + 0.05);
  return score;
}

/**
 * Human-readable ranking:
 * Location + Interest + Freshness + Engagement + Quality + AI relevance
 * + Creator trust + gated promotion (never money-only top rank)
 */
export function rankDiscoveries(
  discoveries: DiscoveryWithRelations[],
  context: FeedViewerContext,
  engagementByDiscovery: Map<string, number>,
  options?: {
    userVector?: EmbeddingVector | null;
    contentVectors?: Map<string, EmbeddingVector>;
    aiQualityById?: Map<string, number>;
    reputationByCreator?: Map<string, number>;
    campaignBoostByDiscovery?: Map<string, number>;
  },
): RankedDiscovery[] {
  return discoveries
    .map((discovery) => {
      const location = locationScore(discovery, context);
      const category = categoryScore(discovery, context);
      const freshness = freshnessScore(discovery.createdAt);
      const quality = qualityScore(discovery, options?.aiQualityById);
      const engagement = clamp(
        (engagementByDiscovery.get(discovery.id) ?? 0) / 20,
      );
      const aiRelevance = aiRelevanceScore(
        discovery.id,
        options?.userVector,
        options?.contentVectors,
      );
      const creatorTrust = creatorTrustScore(
        discovery,
        context,
        options?.reputationByCreator,
      );

      // Paid visibility must pass quality + relevance gates.
      const rawBoost = options?.campaignBoostByDiscovery?.get(discovery.id) ?? 0;
      const promotion =
        rawBoost > 0 && quality >= 0.35 && (aiRelevance >= 0.25 || category >= 0.4)
          ? Math.min(0.18, rawBoost)
          : 0;

      const score =
        location * 0.2 +
        category * 0.16 +
        freshness * 0.14 +
        engagement * 0.1 +
        quality * 0.12 +
        aiRelevance * 0.12 +
        creatorTrust * 0.08 +
        promotion * 0.08;

      return {
        ...discovery,
        score,
        scoreBreakdown: {
          location,
          category,
          freshness,
          quality,
          engagement,
          aiRelevance,
          creatorTrust,
          promotion,
        },
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const timeDiff = b.createdAt.getTime() - a.createdAt.getTime();
      if (timeDiff !== 0) return timeDiff;
      return a.id.localeCompare(b.id);
    });
}

export function encodeFeedCursor(discoveryId: string) {
  return Buffer.from(discoveryId, "utf8").toString("base64url");
}

export function decodeFeedCursor(cursor?: string | null) {
  if (!cursor) return null;
  try {
    return Buffer.from(cursor, "base64url").toString("utf8");
  } catch {
    return null;
  }
}
