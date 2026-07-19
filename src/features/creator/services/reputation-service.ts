import { prisma } from "@/lib/prisma";
import { LOCAL_EXPERT_THRESHOLDS } from "@/features/creator/utils/creator";

/**
 * Creator trust / reputation foundation.
 * Positive: saves, shares, contacts, views (weighted).
 * Negative: reports against creator's discoveries or the user.
 */
export async function recomputeCreatorReputation(userId: string) {
  const discoveryIds = (
    await prisma.discovery.findMany({
      where: { creatorId: userId, deletedAt: null, status: "PUBLISHED" },
      select: { id: true },
    })
  ).map((d) => d.id);

  const [interactionGroups, reportsOnDiscoveries, reportsOnUser, followers, published] =
    await Promise.all([
      discoveryIds.length
        ? prisma.interaction.groupBy({
            by: ["type"],
            where: { discoveryId: { in: discoveryIds } },
            _count: { _all: true },
          })
        : Promise.resolve([]),
      discoveryIds.length
        ? prisma.report.count({
            where: {
              targetType: "DISCOVERY",
              targetId: { in: discoveryIds },
              status: { in: ["OPEN", "REVIEWING", "RESOLVED"] },
            },
          })
        : Promise.resolve(0),
      prisma.report.count({
        where: {
          targetType: "USER",
          targetId: userId,
          status: { in: ["OPEN", "REVIEWING", "RESOLVED"] },
        },
      }),
      prisma.follow.count({
        where: { targetType: "USER", targetId: userId },
      }),
      prisma.discovery.count({
        where: { creatorId: userId, deletedAt: null, status: "PUBLISHED" },
      }),
    ]);

  const counts = Object.fromEntries(
    interactionGroups.map((row) => [row.type, row._count._all]),
  ) as Record<string, number>;

  const views =
    (counts.VIEW ?? 0) +
    (counts.PRODUCT_VIEW ?? 0) +
    (counts.EVENT_VIEW ?? 0);
  const saves = counts.SAVE ?? 0;
  const shares = counts.SHARE ?? 0;
  const contacts = counts.WHATSAPP_CONTACT ?? 0;

  let score =
    Math.log10(views + 1) * 4 +
    saves * 2.5 +
    shares * 2 +
    contacts * 3 +
    followers * 1.5 +
    published * 1.2;

  score -= reportsOnDiscoveries * 8;
  score -= reportsOnUser * 12;

  score = Math.max(0, Math.min(100, Number(score.toFixed(2))));

  const savedItems = discoveryIds.length
    ? await prisma.savedItem.count({
        where: { targetType: "DISCOVERY", targetId: { in: discoveryIds } },
      })
    : 0;

  const localExpert =
    score >= LOCAL_EXPERT_THRESHOLDS.minReputation &&
    published >= LOCAL_EXPERT_THRESHOLDS.minPublished &&
    savedItems >= LOCAL_EXPERT_THRESHOLDS.minSaves &&
    followers >= LOCAL_EXPERT_THRESHOLDS.minFollowers;

  await prisma.profile.update({
    where: { userId },
    data: {
      reputationScore: score,
      localExpert,
    },
  });

  return {
    reputationScore: score,
    localExpert,
    breakdown: {
      views,
      saves,
      shares,
      contacts,
      followers,
      published,
      reportsOnDiscoveries,
      reportsOnUser,
    },
  };
}
