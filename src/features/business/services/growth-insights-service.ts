import { prisma } from "@/lib/prisma";
import { requireOwnedBusiness } from "@/features/business/services/business-service";
import { computeBusinessGrowthScore } from "@/features/business/services/growth-score-service";
import { ensureBusinessSubscription } from "@/features/business/services/subscription-service";
import type {
  AudienceInsight,
  BusinessGrowthInsights,
  DiscoveryPerformanceRow,
} from "@/features/business/types/growth";

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Expanded business intelligence — performance, audience, growth.
 */
export async function getBusinessGrowthInsights(
  ownerId: string,
  businessId: string,
  periodDays = 30,
): Promise<BusinessGrowthInsights> {
  await requireOwnedBusiness(ownerId, businessId);
  const subscription = await ensureBusinessSubscription(businessId);
  const since = new Date(Date.now() - periodDays * 86400000);

  const discoveries = await prisma.discovery.findMany({
    where: { businessId, deletedAt: null },
    select: {
      id: true,
      title: true,
      type: true,
      status: true,
      category: { select: { name: true } },
      location: { select: { city: true, district: true } },
      place: { select: { name: true } },
    },
  });
  const discoveryIds = discoveries.map((d) => d.id);

  const [
    profileViews,
    whatsappBusiness,
    websiteClicks,
    phoneClicks,
    leads,
    interactions,
    growth,
  ] = await Promise.all([
    prisma.businessEvent.count({
      where: { businessId, type: "PROFILE_VIEW", createdAt: { gte: since } },
    }),
    prisma.businessEvent.count({
      where: { businessId, type: "WHATSAPP_CLICK", createdAt: { gte: since } },
    }),
    prisma.businessEvent.count({
      where: { businessId, type: "WEBSITE_CLICK", createdAt: { gte: since } },
    }),
    prisma.businessEvent.count({
      where: { businessId, type: "PHONE_CLICK", createdAt: { gte: since } },
    }),
    prisma.businessLead.count({
      where: { businessId, createdAt: { gte: since } },
    }),
    discoveryIds.length
      ? prisma.interaction.findMany({
          where: {
            discoveryId: { in: discoveryIds },
            createdAt: { gte: since },
            type: {
              in: [
                "VIEW",
                "PRODUCT_VIEW",
                "EVENT_VIEW",
                "SAVE",
                "SHARE",
                "WHATSAPP_CONTACT",
              ],
            },
          },
          select: {
            type: true,
            discoveryId: true,
            createdAt: true,
            discovery: {
              select: {
                category: { select: { name: true } },
                location: { select: { city: true, district: true } },
                place: { select: { name: true } },
              },
            },
          },
        })
      : Promise.resolve([]),
    computeBusinessGrowthScore(businessId),
  ]);

  const byDiscovery = new Map<
    string,
    { views: number; saves: number; shares: number; contacts: number }
  >();
  const locationCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  const hourCounts = new Map<number, number>();
  const trendMap = new Map<string, { views: number; contacts: number }>();

  for (const row of interactions) {
    const bucket = byDiscovery.get(row.discoveryId) ?? {
      views: 0,
      saves: 0,
      shares: 0,
      contacts: 0,
    };
    if (
      row.type === "VIEW" ||
      row.type === "PRODUCT_VIEW" ||
      row.type === "EVENT_VIEW"
    ) {
      bucket.views += 1;
    } else if (row.type === "SAVE") bucket.saves += 1;
    else if (row.type === "SHARE") bucket.shares += 1;
    else if (row.type === "WHATSAPP_CONTACT") bucket.contacts += 1;
    byDiscovery.set(row.discoveryId, bucket);

    const loc =
      row.discovery.place?.name ||
      row.discovery.location?.district ||
      row.discovery.location?.city;
    if (loc) locationCounts.set(loc, (locationCounts.get(loc) ?? 0) + 1);
    const cat = row.discovery.category?.name;
    if (cat) categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);

    const hour = row.createdAt.getHours();
    hourCounts.set(hour, (hourCounts.get(hour) ?? 0) + 1);

    const key = dayKey(row.createdAt);
    const trend = trendMap.get(key) ?? { views: 0, contacts: 0 };
    if (
      row.type === "VIEW" ||
      row.type === "PRODUCT_VIEW" ||
      row.type === "EVENT_VIEW"
    ) {
      trend.views += 1;
    }
    if (row.type === "WHATSAPP_CONTACT") trend.contacts += 1;
    trendMap.set(key, trend);
  }

  const discoveryViews = [...byDiscovery.values()].reduce(
    (sum, row) => sum + row.views,
    0,
  );
  const saves = [...byDiscovery.values()].reduce((sum, row) => sum + row.saves, 0);
  const shares = [...byDiscovery.values()].reduce(
    (sum, row) => sum + row.shares,
    0,
  );
  const contacts = [...byDiscovery.values()].reduce(
    (sum, row) => sum + row.contacts,
    0,
  );

  const topDiscoveries: DiscoveryPerformanceRow[] = discoveries
    .map((d) => {
      const stats = byDiscovery.get(d.id) ?? {
        views: 0,
        saves: 0,
        shares: 0,
        contacts: 0,
      };
      return {
        id: d.id,
        title: d.title,
        type: d.type,
        status: d.status,
        ...stats,
        score:
          stats.views +
          stats.saves * 3 +
          stats.shares * 2 +
          stats.contacts * 4,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  const topLocations = [...locationCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count]) => ({ label, count }));
  const topCategories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count]) => ({ label, count }));
  const peakHours = [...hourCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([hour, count]) => ({ hour, count }));

  const audience: AudienceInsight = {
    topLocations,
    topCategories,
    peakHours,
    summary: buildAudienceSummary(topLocations, peakHours),
  };

  const trends = [...trendMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, value]) => ({ day, ...value }));

  const recommendations = buildRecommendations({
    growth,
    topDiscoveries,
    audience,
    publishedCount: discoveries.filter((d) => d.status === "PUBLISHED").length,
  });

  return {
    overview: {
      profileViews,
      discoveryViews,
      saves,
      shares,
      whatsappClicks: contacts + whatsappBusiness,
      websiteClicks,
      phoneClicks,
      leads,
      discoveryCount: discoveries.length,
      periodDays,
      growthScore: growth.total,
      plan: subscription.plan,
    },
    trends,
    topDiscoveries,
    audience,
    growth,
    recommendations,
  };
}

function buildAudienceSummary(
  locations: Array<{ label: string; count: number }>,
  peakHours: Array<{ hour: number; count: number }>,
) {
  if (locations.length === 0) {
    return "Not enough audience data yet — keep publishing quality discoveries.";
  }
  const places = locations
    .slice(0, 2)
    .map((l) => l.label)
    .join(" and ");
  const peak = peakHours[0];
  const peakText =
    peak != null
      ? ` Peak activity around ${formatHour(peak.hour)}.`
      : "";
  return `Most people discovering you are from ${places}.${peakText}`;
}

function formatHour(hour: number) {
  const suffix = hour >= 12 ? "pm" : "am";
  const h = hour % 12 || 12;
  return `${h}${suffix}`;
}

function buildRecommendations(input: {
  growth: { profileCompleteness: number; contentQuality: number; total: number };
  topDiscoveries: DiscoveryPerformanceRow[];
  audience: AudienceInsight;
  publishedCount: number;
}) {
  const tips: string[] = [];
  if (input.growth.profileCompleteness < 70) {
    tips.push("Complete your profile (logo, hours, WhatsApp) to improve trust.");
  }
  if (input.publishedCount < 3) {
    tips.push("Publish at least 3 high-quality discoveries this week.");
  }
  if (input.topDiscoveries[0]?.contacts === 0) {
    tips.push("Add clear WhatsApp CTAs — contacts are your growth signal.");
  }
  if (input.audience.peakHours[0]) {
    const hour = input.audience.peakHours[0].hour;
    tips.push(
      `Your audience is most active around ${formatHour(hour)} — schedule posts near then.`,
    );
  }
  if (input.growth.total >= 60) {
    tips.push("Strong growth score — try a relevance-gated campaign on your top discovery.");
  }
  return tips.slice(0, 5);
}
