import { describe, expect, it } from "vitest";
import {
  campaignCreateSchema,
  scheduleDiscoverySchema,
} from "@/features/business/schemas/growth";
import {
  MAX_CAMPAIGN_BOOST,
  MIN_QUALITY_FOR_PROMO,
  MIN_RELEVANCE_FOR_PROMO,
} from "@/features/business/utils/promotion";

describe("campaign foundation", () => {
  it("validates campaign create payload", () => {
    const startsAt = new Date();
    const endsAt = new Date(Date.now() + 86400000);
    const campaign = campaignCreateSchema.parse({
      discoveryId: "11111111-1111-4111-8111-111111111111",
      name: "Lunch deals this week",
      locationHint: "Wuse",
      startsAt,
      endsAt,
      status: "ACTIVE",
    });
    expect(campaign.name).toContain("Lunch");
  });

  it("caps promotion boost below guaranteed-top threshold", () => {
    expect(MAX_CAMPAIGN_BOOST).toBeLessThanOrEqual(0.2);
    expect(MIN_QUALITY_FOR_PROMO).toBeGreaterThan(0);
    expect(MIN_RELEVANCE_FOR_PROMO).toBeGreaterThan(0);
  });
});

describe("monetization entitlements", () => {
  it("gates premium features by plan", async () => {
    const { planHasFeature, getPlanDefinition, PLAN_CATALOG } = await import(
      "@/features/monetization/utils/plan-catalog"
    );
    expect(PLAN_CATALOG).toHaveLength(3);
    expect(planHasFeature("FREE", "campaigns")).toBe(false);
    expect(planHasFeature("BUSINESS_PRO", "premium_analytics")).toBe(true);
    expect(planHasFeature("ENTERPRISE", "unlimited_campaigns")).toBe(true);
    expect(getPlanDefinition("FREE").maxActivePromotions).toBe(0);
  });

  it("lists payment and marketplace foundations without billing", async () => {
    const { listPaymentProviderFoundations } = await import(
      "@/features/monetization/stubs/payment-providers"
    );
    const { listMarketplaceFeeFoundations } = await import(
      "@/features/monetization/stubs/marketplace-fees"
    );
    expect(listPaymentProviderFoundations().every((p) => p.status === "planned")).toBe(
      true,
    );
    expect(
      listMarketplaceFeeFoundations().every((f) => f.billingRequired === false),
    ).toBe(true);
  });
});

describe("content calendar", () => {
  it("validates schedule discovery payload", () => {
    const scheduled = scheduleDiscoverySchema.parse({
      discoveryId: "11111111-1111-4111-8111-111111111111",
      scheduledAt: new Date(Date.now() + 3600000),
    });
    expect(scheduled.discoveryId).toBeTruthy();
  });
});
