import { prisma } from "@/lib/prisma";
import type { BusinessPlan } from "@/generated/prisma/client";
import { requireOwnedBusiness } from "@/features/business/services/business-service";
import { ok } from "@/services";
import {
  featuresForPlan,
  PLAN_CATALOG,
} from "@/features/monetization/utils/plan-catalog";

/** @deprecated Prefer PLAN_CATALOG / featuresForPlan from monetization */
const PLAN_FEATURES: Record<BusinessPlan, string[]> = {
  FREE: featuresForPlan("FREE"),
  BUSINESS_PRO: featuresForPlan("BUSINESS_PRO"),
  ENTERPRISE: featuresForPlan("ENTERPRISE"),
};

/**
 * Subscription foundation — no billing providers yet.
 */
export async function ensureBusinessSubscription(businessId: string) {
  const existing = await prisma.businessSubscription.findUnique({
    where: { businessId },
  });
  if (existing) return existing;

  return prisma.businessSubscription.create({
    data: {
      businessId,
      plan: "FREE",
      status: "ACTIVE",
      features: featuresForPlan("FREE"),
    },
  });
}

export async function getBusinessSubscription(
  ownerId: string,
  businessId: string,
) {
  await requireOwnedBusiness(ownerId, businessId);
  const sub = await ensureBusinessSubscription(businessId);
  return {
    ...sub,
    featureCatalog: PLAN_FEATURES,
    planCatalog: PLAN_CATALOG,
  };
}

/**
 * Dev/admin helper to set plan without payment (billing later).
 */
export async function setBusinessPlan(
  ownerId: string,
  businessId: string,
  plan: BusinessPlan,
) {
  await requireOwnedBusiness(ownerId, businessId);
  await ensureBusinessSubscription(businessId);
  const updated = await prisma.businessSubscription.update({
    where: { businessId },
    data: {
      plan,
      features: featuresForPlan(plan),
      status: "ACTIVE",
      startedAt: new Date(),
    },
  });
  return ok(updated);
}

export { PLAN_FEATURES };
