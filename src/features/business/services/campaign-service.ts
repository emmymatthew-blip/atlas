import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { fail, ok, type ServiceResult } from "@/services";
import { requireOwnedBusiness } from "@/features/business/services/business-service";
import {
  campaignCreateSchema,
  campaignUpdateSchema,
  type CampaignCreateInput,
} from "@/features/business/schemas/growth";
import {
  MAX_CAMPAIGN_BOOST,
} from "@/features/business/utils/promotion";

export {
  MAX_CAMPAIGN_BOOST,
  MIN_QUALITY_FOR_PROMO,
  MIN_RELEVANCE_FOR_PROMO,
} from "@/features/business/utils/promotion";

export async function createCampaign(
  ownerId: string,
  businessId: string,
  raw: CampaignCreateInput,
) {
  await requireOwnedBusiness(ownerId, businessId);
  const input = campaignCreateSchema.parse(raw);

  const discovery = await prisma.discovery.findFirst({
    where: {
      id: input.discoveryId,
      businessId,
      deletedAt: null,
    },
  });
  if (!discovery) return fail("Discovery not found for this business", "NOT_FOUND");

  const status =
    input.status === "ACTIVE"
      ? "ACTIVE"
      : input.startsAt > new Date()
        ? "SCHEDULED"
        : input.status;

  const campaign = await prisma.campaign.create({
    data: {
      businessId,
      discoveryId: input.discoveryId,
      name: input.name,
      audience: (input.audience as Prisma.InputJsonValue | undefined) ?? undefined,
      locationId: input.locationId ?? null,
      locationHint: input.locationHint ?? null,
      budget:
        input.budget == null ? null : new Prisma.Decimal(input.budget),
      currency: input.currency ?? "NGN",
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      status,
      boostWeight: Math.min(MAX_CAMPAIGN_BOOST, 0.12),
    },
  });

  return ok(campaign);
}

export async function updateCampaign(
  ownerId: string,
  businessId: string,
  campaignId: string,
  raw: unknown,
) {
  await requireOwnedBusiness(ownerId, businessId);
  const input = campaignUpdateSchema.parse(raw);
  const existing = await prisma.campaign.findFirst({
    where: { id: campaignId, businessId },
  });
  if (!existing) return fail("Campaign not found", "NOT_FOUND");

  const updated = await prisma.campaign.update({
    where: { id: campaignId },
    data: {
      ...(input.status ? { status: input.status } : {}),
      ...(input.name ? { name: input.name } : {}),
      ...(input.endsAt ? { endsAt: input.endsAt } : {}),
    },
  });
  return ok(updated);
}

export async function listCampaigns(ownerId: string, businessId: string) {
  await requireOwnedBusiness(ownerId, businessId);
  return prisma.campaign.findMany({
    where: { businessId },
    include: {
      discovery: { select: { id: true, title: true, type: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

/**
 * Active campaigns eligible for a soft feed boost.
 * Quality/relevance gates applied in ranking — not here.
 */
export async function getActiveCampaignBoostMap(
  discoveryIds: string[],
): Promise<Map<string, number>> {
  if (discoveryIds.length === 0) return new Map();
  const now = new Date();
  const rows = await prisma.campaign.findMany({
    where: {
      discoveryId: { in: discoveryIds },
      status: "ACTIVE",
      startsAt: { lte: now },
      endsAt: { gte: now },
    },
    select: { discoveryId: true, boostWeight: true },
  });

  const map = new Map<string, number>();
  for (const row of rows) {
    const weight = Math.min(MAX_CAMPAIGN_BOOST, Math.max(0, row.boostWeight));
    const prior = map.get(row.discoveryId) ?? 0;
    map.set(row.discoveryId, Math.max(prior, weight));
  }
  return map;
}

export async function startCampaign(
  ownerId: string,
  businessId: string,
  campaignId: string,
): Promise<ServiceResult<{ id: string; status: string }>> {
  const result = await updateCampaign(ownerId, businessId, campaignId, {
    status: "ACTIVE",
  });
  if (!result.success) return result;
  return ok({ id: result.data.id, status: result.data.status });
}
