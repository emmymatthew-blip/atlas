import { prisma } from "@/lib/prisma";
import type { PlatformMetrics } from "@/features/analytics/types/events";

/**
 * Internal metrics for admin overview.
 * Focuses on successful discoveries and contacts — not vanity alone.
 */
export async function getPlatformMetrics(): Promise<PlatformMetrics> {
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    active7d,
    discoveriesCreated,
    discoveryViews,
    businessAccounts,
    whatsappContacts,
    saves,
    shares,
    follows,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.interaction
      .groupBy({
        by: ["userId"],
        where: { createdAt: { gte: since7d } },
      })
      .then((rows) => rows.length),
    prisma.discovery.count({
      where: { deletedAt: null, status: "PUBLISHED" },
    }),
    prisma.interaction.count({
      where: {
        type: { in: ["VIEW", "PRODUCT_VIEW", "EVENT_VIEW", "JOB_VIEW", "PROPERTY_VIEW"] },
      },
    }),
    prisma.business.count({ where: { deletedAt: null } }),
    prisma.interaction.count({ where: { type: "WHATSAPP_CONTACT" } }),
    prisma.savedItem.count(),
    prisma.interaction.count({ where: { type: "SHARE" } }),
    prisma.follow.count(),
  ]);

  return {
    users: { total: totalUsers, active7d },
    content: { discoveriesCreated, discoveryViews },
    business: { accounts: businessAccounts, whatsappContacts },
    engagement: { saves, shares, follows },
  };
}
