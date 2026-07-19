import { prisma } from "@/lib/prisma";
import type { BusinessPlan } from "@/generated/prisma/client";
import { getPlanDefinition } from "@/features/monetization/utils/plan-catalog";
import { fail, ok, type ServiceResult } from "@/services";

/**
 * Abuse prevention for paid visibility.
 * Blocks spam promotions and low-quality content from going ACTIVE.
 */
export async function validatePromotionEligibility(input: {
  businessId: string;
  discoveryId: string;
  plan: BusinessPlan;
  activating: boolean;
}): Promise<ServiceResult<{ flags: string[] }>> {
  const flags: string[] = [];
  const definition = getPlanDefinition(input.plan);

  if (input.activating && definition.maxActivePromotions === 0) {
    return fail(
      "Active promotions require Business Pro or Enterprise.",
      "ENTITLEMENT_DENIED",
    );
  }

  if (input.activating) {
    const activeCount = await prisma.campaign.count({
      where: {
        businessId: input.businessId,
        status: "ACTIVE",
        endsAt: { gte: new Date() },
      },
    });
    if (
      !definition.features.includes("unlimited_campaigns") &&
      activeCount >= definition.maxActivePromotions
    ) {
      return fail(
        `Plan allows at most ${definition.maxActivePromotions} active promotions.`,
        "PROMOTION_LIMIT",
      );
    }
  }

  const discovery = await prisma.discovery.findFirst({
    where: {
      id: input.discoveryId,
      businessId: input.businessId,
      deletedAt: null,
    },
    include: {
      media: { take: 1 },
      enrichment: true,
    },
  });

  if (!discovery) {
    return fail("Discovery not found for this business", "NOT_FOUND");
  }

  if (input.activating && discovery.status !== "PUBLISHED") {
    return fail(
      "Only published discoveries can be promoted.",
      "PROMOTION_QUALITY",
    );
  }

  const descLen = (discovery.description ?? "").trim().length;
  if (input.activating && descLen < 40) {
    flags.push("thin_description");
    return fail(
      "Promoted discoveries need a clearer description (min 40 characters).",
      "PROMOTION_QUALITY",
    );
  }

  if (input.activating && discovery.media.length === 0) {
    flags.push("missing_media");
    return fail(
      "Promoted discoveries require at least one image.",
      "PROMOTION_QUALITY",
    );
  }

  const spamScore = discovery.enrichment?.spamScore ?? 0;
  const qualityScore = discovery.enrichment?.qualityScore ?? 0.5;
  if (input.activating && spamScore >= 0.6) {
    flags.push("spam_signal");
    return fail(
      "This discovery looks low-quality or spammy and cannot be promoted.",
      "PROMOTION_ABUSE",
    );
  }
  if (input.activating && qualityScore > 0 && qualityScore < 0.3) {
    flags.push("low_quality");
    return fail(
      "Improve content quality before promoting this discovery.",
      "PROMOTION_QUALITY",
    );
  }

  // Rate limit: max 10 promotion creates / day / business
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const createdToday = await prisma.campaign.count({
    where: { businessId: input.businessId, createdAt: { gte: dayAgo } },
  });
  if (!input.activating && createdToday >= 10) {
    return fail(
      "Promotion create limit reached for today. Try again tomorrow.",
      "PROMOTION_RATE_LIMIT",
    );
  }

  return ok({ flags });
}
