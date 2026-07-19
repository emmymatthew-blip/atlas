import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/features/admin/services";

/**
 * Admin monetization overview — foundation metrics (no payment ledger yet).
 */
export async function getMonetizationOverview() {
  await requireAdmin();

  const [byPlan, activePromotions, subscriptions, recentPromotions] =
    await Promise.all([
      prisma.businessSubscription.groupBy({
        by: ["plan"],
        _count: { _all: true },
      }),
      prisma.campaign.count({
        where: {
          status: "ACTIVE",
          endsAt: { gte: new Date() },
        },
      }),
      prisma.businessSubscription.findMany({
        where: { status: "ACTIVE" },
        include: {
          business: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 40,
      }),
      prisma.campaign.findMany({
        where: { status: { in: ["ACTIVE", "SCHEDULED", "PAUSED"] } },
        include: {
          business: { select: { name: true, slug: true } },
          discovery: { select: { title: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

  const planCounts = {
    FREE: 0,
    BUSINESS_PRO: 0,
    ENTERPRISE: 0,
  };
  for (const row of byPlan) {
    planCounts[row.plan] = row._count._all;
  }

  return {
    /** Placeholder until payment providers land */
    revenue: {
      mrrEstimate: 0,
      currency: "NGN",
      note: "Billing not connected — figures are placeholders.",
    },
    planCounts,
    activePromotions,
    subscriptions,
    recentPromotions,
  };
}
