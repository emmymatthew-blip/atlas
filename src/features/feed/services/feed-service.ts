import { prisma } from "@/lib/prisma";
import {
  decodeFeedCursor,
  encodeFeedCursor,
  rankDiscoveries,
} from "@/features/feed/services/feed-ranking-service";
import type {
  FeedPage,
  FeedQuery,
  FeedViewerContext,
} from "@/features/feed/types/feed";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

const discoveryInclude = {
  media: { orderBy: { sortOrder: "asc" as const } },
  category: true,
  location: true,
  place: true,
  business: true,
  creator: {
    include: {
      profile: true,
    },
  },
};

export async function buildViewerContext(
  userId?: string | null,
): Promise<FeedViewerContext> {
  if (!userId) {
    return {
      userId: null,
      interests: [],
      locationId: null,
      city: null,
      recentCategoryIds: [],
      recentLocationIds: [],
      followedCreatorIds: [],
    };
  }

  const [profile, learning, creatorFollows] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId },
      include: { location: true },
    }),
    import("@/features/interactions/services").then((mod) =>
      mod.getUserLearningSignals(userId),
    ),
    prisma.follow.findMany({
      where: { userId, targetType: "USER" },
      select: { targetId: true },
      take: 100,
    }),
  ]);

  return {
    userId,
    interests: profile?.interests ?? learning.interests,
    locationId: profile?.locationId ?? null,
    city: profile?.location?.city ?? null,
    recentCategoryIds: learning.favoriteCategories.map((c) => c.id),
    recentLocationIds: learning.favoriteLocations.map((l) => l.id),
    followedCreatorIds: creatorFollows.map((f) => f.targetId),
  };
}

async function loadEngagementMap(discoveryIds: string[]) {
  if (discoveryIds.length === 0) return new Map<string, number>();

  const grouped = await prisma.interaction.groupBy({
    by: ["discoveryId"],
    where: {
      discoveryId: { in: discoveryIds },
      type: {
        in: [
          "VIEW",
          "PRODUCT_VIEW",
          "EVENT_VIEW",
          "JOB_VIEW",
          "PROPERTY_VIEW",
          "SAVE",
          "SHARE",
          "WHATSAPP_CONTACT",
          "FOLLOW",
          "CLICK",
        ],
      },
    },
    _count: { _all: true },
  });

  return new Map(
    grouped.map((row) => [row.discoveryId, row._count._all] as const),
  );
}

/**
 * Eligibility → candidates → rank → cursor page.
 */
export async function getFeedPage(query: FeedQuery): Promise<FeedPage> {
  const limit = Math.min(Math.max(query.limit ?? 8, 1), 20);
  const context = await buildViewerContext(query.userId);
  const cursorId = decodeFeedCursor(query.cursor);

  const candidates = (await prisma.discovery.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.locationId ? { locationId: query.locationId } : {}),
    },
    include: discoveryInclude,
    orderBy: [{ createdAt: "desc" }],
    take: 120,
  })) as DiscoveryWithRelations[];

  const engagement = await loadEngagementMap(candidates.map((item) => item.id));

  let userVector = null as Awaited<
    ReturnType<
      typeof import("@/features/ai/server").getUserEmbeddingVector
    >
  >;
  let contentVectors = new Map<string, number[]>();
  let aiQualityById = new Map<string, number>();
  let reputationByCreator = new Map<string, number>();

  try {
    const ai = await import("@/features/ai/server");
    if (query.userId) {
      userVector = await ai.getUserEmbeddingVector(query.userId);
      // Refresh preference embedding in background occasionally.
      void ai.enqueueUserEmbedding(query.userId).catch(() => undefined);
    }
    contentVectors = await ai.getContentEmbeddingMap(
      candidates.map((item) => item.id),
    );
    const enrichments = await prisma.discoveryEnrichment.findMany({
      where: { discoveryId: { in: candidates.map((item) => item.id) } },
      select: { discoveryId: true, qualityScore: true, spamScore: true },
    });
    aiQualityById = new Map(
      enrichments
        .filter((row) => row.spamScore < 0.7)
        .map((row) => [row.discoveryId, row.qualityScore]),
    );

    const creatorIds = [...new Set(candidates.map((item) => item.creatorId))];
    const profiles = await prisma.profile.findMany({
      where: { userId: { in: creatorIds } },
      select: { userId: true, reputationScore: true },
    });
    reputationByCreator = new Map(
      profiles.map((p) => [p.userId, p.reputationScore]),
    );
  } catch {
    // AI / reputation must never break the feed.
  }

  let campaignBoostByDiscovery = new Map<string, number>();
  try {
    const { getActiveCampaignBoostMap } = await import(
      "@/features/business/services/campaign-service"
    );
    campaignBoostByDiscovery = await getActiveCampaignBoostMap(
      candidates.map((item) => item.id),
    );
  } catch {
    // Campaigns optional — feed continues.
  }

  const ranked = rankDiscoveries(candidates, context, engagement, {
    userVector,
    contentVectors,
    aiQualityById,
    reputationByCreator,
    campaignBoostByDiscovery,
  });

  let startIndex = 0;
  if (cursorId) {
    const cursorIndex = ranked.findIndex((item) => item.id === cursorId);
    startIndex = cursorIndex >= 0 ? cursorIndex + 1 : 0;
  }

  const pageItems = ranked.slice(startIndex, startIndex + limit);
  const last = pageItems[pageItems.length - 1];
  const hasMore = startIndex + limit < ranked.length;

  return {
    discoveries: pageItems,
    nextCursor: hasMore && last ? encodeFeedCursor(last.id) : null,
    hasMore,
  };
}
