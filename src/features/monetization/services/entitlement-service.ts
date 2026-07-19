import { prisma } from "@/lib/prisma";
import type { BusinessPlan } from "@/generated/prisma/client";
import type { EntitlementCheck, FeatureKey } from "@/features/monetization/types";
import {
  getPlanDefinition,
  planHasFeature,
} from "@/features/monetization/utils/plan-catalog";
import { ensureBusinessSubscription } from "@/features/business/services/subscription-service";
import { fail, ok, type ServiceResult } from "@/services";

export async function getBusinessPlan(businessId: string): Promise<BusinessPlan> {
  const sub = await ensureBusinessSubscription(businessId);
  if (sub.status !== "ACTIVE") return "FREE";
  return sub.plan;
}

export async function checkFeatureAccess(
  businessId: string,
  feature: FeatureKey,
): Promise<EntitlementCheck> {
  const plan = await getBusinessPlan(businessId);
  const allowed = planHasFeature(plan, feature);
  return {
    allowed,
    plan,
    feature,
    reason: allowed
      ? undefined
      : `${feature} requires a higher plan than ${plan}.`,
  };
}

export async function assertFeatureAccess(
  businessId: string,
  feature: FeatureKey,
): Promise<ServiceResult<{ plan: BusinessPlan }>> {
  const check = await checkFeatureAccess(businessId, feature);
  if (!check.allowed) {
    return fail(check.reason ?? "Upgrade required", "ENTITLEMENT_DENIED");
  }
  return ok({ plan: check.plan });
}

export async function getEntitlementSummary(
  ownerId: string,
  businessId: string,
) {
  const { requireOwnedBusiness } = await import(
    "@/features/business/services/business-service"
  );
  await requireOwnedBusiness(ownerId, businessId);
  const sub = await ensureBusinessSubscription(businessId);
  const definition = getPlanDefinition(sub.plan);
  return {
    subscription: sub,
    plan: definition,
    catalog: (
      await import("@/features/monetization/utils/plan-catalog")
    ).PLAN_CATALOG,
  };
}

/** Count published discoveries created this calendar month. */
export async function countMonthlyDiscoveries(businessId: string) {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return prisma.discovery.count({
    where: {
      businessId,
      deletedAt: null,
      createdAt: { gte: start },
      status: { in: ["PUBLISHED", "SCHEDULED"] },
    },
  });
}
