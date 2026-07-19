import { prisma } from "@/lib/prisma";

/**
 * Preference learning foundation for future AI recommendations.
 * Aggregates interaction history into favorite categories/locations.
 */
export async function getUserLearningSignals(userId: string) {
  const [interactions, follows, saves, profile] = await Promise.all([
    prisma.interaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        discovery: {
          select: {
            categoryId: true,
            locationId: true,
            type: true,
          },
        },
      },
    }),
    prisma.follow.findMany({ where: { userId } }),
    prisma.savedItem.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.profile.findUnique({ where: { userId } }),
  ]);

  const categoryCounts = new Map<string, number>();
  const locationCounts = new Map<string, number>();
  const typeWeights: Record<string, number> = {
    VIEW: 1,
    PRODUCT_VIEW: 1.2,
    EVENT_VIEW: 1.2,
    JOB_VIEW: 1.3,
    PROPERTY_VIEW: 1.3,
    SAVE: 3,
    SHARE: 2.5,
    WHATSAPP_CONTACT: 4,
    FOLLOW: 3,
    CLICK: 1.5,
    HIDE: -2,
    REPORT: -5,
  };

  for (const row of interactions) {
    const weight = typeWeights[row.type] ?? 1;
    if (row.discovery.categoryId) {
      categoryCounts.set(
        row.discovery.categoryId,
        (categoryCounts.get(row.discovery.categoryId) ?? 0) + weight,
      );
    }
    if (row.discovery.locationId) {
      locationCounts.set(
        row.discovery.locationId,
        (locationCounts.get(row.discovery.locationId) ?? 0) + weight,
      );
    }
  }

  const favoriteCategories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id, score]) => ({ id, score }));

  const favoriteLocations = [...locationCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id, score]) => ({ id, score }));

  return {
    favoriteCategories,
    favoriteLocations,
    followedTargets: follows.map((f) => ({
      type: f.targetType,
      id: f.targetId,
    })),
    savedCount: saves.length,
    interests: profile?.interests ?? [],
    interactionHistory: interactions.map((row) => ({
      type: row.type,
      discoveryId: row.discoveryId,
      createdAt: row.createdAt,
      categoryId: row.discovery.categoryId,
      locationId: row.discovery.locationId,
    })),
  };
}
