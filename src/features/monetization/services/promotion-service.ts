import { Prisma } from "@/generated/prisma/client";
import {
  createCampaign,
  listCampaigns,
  startCampaign,
  updateCampaign,
} from "@/features/business/services/campaign-service";
import type { CampaignCreateInput } from "@/features/business/schemas/growth";
import { assertFeatureAccess, getBusinessPlan } from "@/features/monetization/services/entitlement-service";
import { validatePromotionEligibility } from "@/features/monetization/services/abuse-service";
import { fail, type ServiceResult } from "@/services";

export type PromotionCreateInput = CampaignCreateInput & {
  budget?: number | null;
  currency?: string;
};

/**
 * Promotions = Campaigns with entitlement + abuse gates.
 * Ranking boost remains capped and quality-gated in the feed.
 */
export async function createPromotion(
  ownerId: string,
  businessId: string,
  raw: PromotionCreateInput,
) {
  const draftOnly = raw.status !== "ACTIVE";
  const feature = draftOnly ? "manual_campaigns_draft" : "campaigns";
  const access = await assertFeatureAccess(businessId, feature);
  if (!access.success) return access;

  const plan = await getBusinessPlan(businessId);
  const eligibility = await validatePromotionEligibility({
    businessId,
    discoveryId: raw.discoveryId,
    plan,
    activating: raw.status === "ACTIVE",
  });
  if (!eligibility.success) return eligibility;

  const result = await createCampaign(ownerId, businessId, {
    ...raw,
    audience: {
      ...(raw.audience ?? {}),
      ...(raw.budget != null ? { budget: raw.budget } : {}),
      ...(raw.currency ? { currency: raw.currency } : {}),
    },
  });

  if (result.success && (raw.budget != null || raw.currency)) {
    const { prisma } = await import("@/lib/prisma");
    await prisma.campaign.update({
      where: { id: result.data.id },
      data: {
        budget:
          raw.budget == null ? null : new Prisma.Decimal(raw.budget),
        currency: raw.currency ?? "NGN",
        moderationFlags: eligibility.data.flags,
      },
    });
  }

  return result;
}

export async function activatePromotion(
  ownerId: string,
  businessId: string,
  promotionId: string,
) {
  const access = await assertFeatureAccess(businessId, "campaigns");
  if (!access.success) return access;

  const { prisma } = await import("@/lib/prisma");
  const campaign = await prisma.campaign.findFirst({
    where: { id: promotionId, businessId },
  });
  if (!campaign) return fail("Promotion not found", "NOT_FOUND");

  const plan = await getBusinessPlan(businessId);
  const eligibility = await validatePromotionEligibility({
    businessId,
    discoveryId: campaign.discoveryId,
    plan,
    activating: true,
  });
  if (!eligibility.success) return eligibility;

  return startCampaign(ownerId, businessId, promotionId);
}

export async function listPromotions(ownerId: string, businessId: string) {
  return listCampaigns(ownerId, businessId);
}

export async function pausePromotion(
  ownerId: string,
  businessId: string,
  promotionId: string,
): Promise<ServiceResult<unknown>> {
  return updateCampaign(ownerId, businessId, promotionId, {
    status: "PAUSED",
  });
}
