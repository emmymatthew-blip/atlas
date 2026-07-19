import type { BusinessPlan } from "@/generated/prisma/client";
import type { FeatureKey, PlanDefinition } from "@/features/monetization/types";

/**
 * Canonical plan catalog — single source for UI + entitlements.
 * Billing is not connected; plan changes are foundation-only.
 */
export const PLAN_CATALOG: PlanDefinition[] = [
  {
    plan: "FREE",
    name: "Free",
    priceLabel: "₦0",
    description: "Basic profile, posting, and draft promotions.",
    features: ["basic_analytics", "basic_posting", "manual_campaigns_draft"],
    maxActivePromotions: 0,
    maxDiscoveriesPerMonth: 30,
  },
  {
    plan: "BUSINESS_PRO",
    name: "Business Pro",
    priceLabel: "Coming soon",
    description:
      "Advanced analytics, active promotions, AI assistant, and growth tools.",
    features: [
      "basic_analytics",
      "basic_posting",
      "manual_campaigns_draft",
      "growth_insights",
      "premium_analytics",
      "campaigns",
      "content_calendar",
      "ai_assistant",
      "discovery_posts_extended",
    ],
    maxActivePromotions: 3,
    maxDiscoveriesPerMonth: 200,
  },
  {
    plan: "ENTERPRISE",
    name: "Enterprise",
    priceLabel: "Contact sales",
    description: "Unlimited campaigns, API access, and priority support.",
    features: [
      "basic_analytics",
      "basic_posting",
      "manual_campaigns_draft",
      "growth_insights",
      "premium_analytics",
      "campaigns",
      "content_calendar",
      "ai_assistant",
      "discovery_posts_extended",
      "api_access",
      "priority_support",
      "unlimited_campaigns",
    ],
    maxActivePromotions: 25,
    maxDiscoveriesPerMonth: null,
  },
];

export function getPlanDefinition(plan: BusinessPlan): PlanDefinition {
  return PLAN_CATALOG.find((item) => item.plan === plan) ?? PLAN_CATALOG[0]!;
}

export function planHasFeature(plan: BusinessPlan, feature: FeatureKey) {
  return getPlanDefinition(plan).features.includes(feature);
}

/** Legacy string list for BusinessSubscription.features JSON. */
export function featuresForPlan(plan: BusinessPlan): string[] {
  return getPlanDefinition(plan).features;
}
