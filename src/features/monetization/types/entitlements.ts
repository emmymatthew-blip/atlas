import type { BusinessPlan } from "@/generated/prisma/client";

/** Feature keys gated by subscription plan. */
export type FeatureKey =
  | "basic_analytics"
  | "basic_posting"
  | "manual_campaigns_draft"
  | "growth_insights"
  | "premium_analytics"
  | "campaigns"
  | "content_calendar"
  | "ai_assistant"
  | "discovery_posts_extended"
  | "api_access"
  | "priority_support"
  | "unlimited_campaigns";

export type PlanDefinition = {
  plan: BusinessPlan;
  name: string;
  priceLabel: string;
  description: string;
  features: FeatureKey[];
  maxActivePromotions: number;
  maxDiscoveriesPerMonth: number | null;
};

export type EntitlementCheck = {
  allowed: boolean;
  plan: BusinessPlan;
  feature: FeatureKey;
  reason?: string;
};

/** Alias — Campaign is the promotion entity. */
export type Promotion = {
  id: string;
  businessId: string;
  discoveryId: string;
  name: string;
  status: string;
  budget?: string | number | null;
  currency?: string;
  startsAt: Date | string;
  endsAt: Date | string;
};
