import { prisma } from "@/lib/prisma";
import { computeCompletenessScore } from "@/features/business/utils/trust";
import type { GrowthScoreBreakdown } from "@/features/business/types/growth";

/**
 * Business Growth Score — tools quality + engagement, not ad spend.
 */
export async function computeBusinessGrowthScore(businessId: string) {
  const business = await prisma.business.findFirst({
    where: { id: businessId, deletedAt: null },
    include: {
      discoveries: {
        where: { deletedAt: null },
        include: {
          media: { take: 1 },
          enrichment: { select: { qualityScore: true } },
        },
      },
    },
  });
  if (!business) {
    return {
      profileCompleteness: 0,
      contentQuality: 0,
      customerEngagement: 0,
      responseActivity: 0,
      verification: 0,
      total: 0,
    } satisfies GrowthScoreBreakdown;
  }

  const profileCompleteness = computeCompletenessScore(business) / 100;

  const published = business.discoveries.filter((d) => d.status === "PUBLISHED");
  let contentQuality = 0.2;
  if (published.length > 0) contentQuality += 0.2;
  if (published.length >= 3) contentQuality += 0.15;
  const avgEnrichment =
    published.reduce(
      (sum, d) => sum + (d.enrichment?.qualityScore ?? 0.4),
      0,
    ) / Math.max(published.length, 1);
  contentQuality = Math.min(1, contentQuality + avgEnrichment * 0.35);
  if (published.some((d) => d.media.length > 0)) contentQuality = Math.min(1, contentQuality + 0.1);

  const discoveryIds = published.map((d) => d.id);
  const since = new Date(Date.now() - 30 * 86400000);
  const [interactions, leads, events] = await Promise.all([
    discoveryIds.length
      ? prisma.interaction.count({
          where: {
            discoveryId: { in: discoveryIds },
            createdAt: { gte: since },
            type: { in: ["VIEW", "SAVE", "SHARE", "WHATSAPP_CONTACT"] },
          },
        })
      : Promise.resolve(0),
    prisma.businessLead.count({
      where: { businessId, createdAt: { gte: since } },
    }),
    prisma.businessEvent.count({
      where: { businessId, createdAt: { gte: since } },
    }),
  ]);

  const customerEngagement = Math.min(
    1,
    Math.log10(interactions + leads + events + 1) / 2.5,
  );

  const responseActivity = Math.min(
    1,
    (business.responseRate ?? 0.35) + (leads > 0 ? 0.2 : 0),
  );

  const verification = business.verified
    ? 1
    : business.verificationStatus === "PENDING"
      ? 0.45
      : 0.15;

  const total = Number(
    (
      (profileCompleteness * 0.2 +
        contentQuality * 0.25 +
        customerEngagement * 0.25 +
        responseActivity * 0.15 +
        verification * 0.15) *
      100
    ).toFixed(1),
  );

  await prisma.business.update({
    where: { id: businessId },
    data: { growthScore: total },
  });

  return {
    profileCompleteness: Number((profileCompleteness * 100).toFixed(1)),
    contentQuality: Number((contentQuality * 100).toFixed(1)),
    customerEngagement: Number((customerEngagement * 100).toFixed(1)),
    responseActivity: Number((responseActivity * 100).toFixed(1)),
    verification: Number((verification * 100).toFixed(1)),
    total,
  } satisfies GrowthScoreBreakdown;
}
