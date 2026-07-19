import { getBusinessGrowthInsights } from "@/features/business/services/growth-insights-service";
import { assertFeatureAccess } from "@/features/monetization/services/entitlement-service";
import { fail, ok } from "@/services";

/**
 * Premium analytics for Business Pro / Enterprise.
 * Free plan keeps basic overview via growth route without this bundle.
 */
export async function getPremiumBusinessInsights(
  ownerId: string,
  businessId: string,
) {
  const access = await assertFeatureAccess(businessId, "premium_analytics");
  if (!access.success) {
    return fail(
      "Premium insights require Business Pro or Enterprise.",
      "ENTITLEMENT_DENIED",
    );
  }

  const data = await getBusinessGrowthInsights(ownerId, businessId);
  const recommendations = [...(data.recommendations ?? [])];

  if (data.audience.topLocations[0]) {
    recommendations.unshift(
      `Focus promotions near ${data.audience.topLocations[0].label} — your strongest audience pocket.`,
    );
  }
  if (data.topDiscoveries[0]) {
    recommendations.unshift(
      `Promote “${data.topDiscoveries[0].title}” — it leads engagement right now.`,
    );
  }

  const uniqueTips = Array.from(new Set(recommendations)).slice(0, 6);

  return ok({
    customerTrends: {
      views: data.overview.discoveryViews,
      saves: data.overview.saves,
      whatsappContacts: data.overview.whatsappClicks,
      profileViews: data.overview.profileViews,
      leads: data.overview.leads,
    },
    audienceLocations: data.audience.topLocations,
    bestPerformingContent: data.topDiscoveries.map((item) => ({
      id: item.id,
      title: item.title,
      views: item.views,
      contacts: item.contacts,
    })),
    growthRecommendations: uniqueTips,
    trendSeries: data.trends,
    plan: access.data.plan,
  });
}
