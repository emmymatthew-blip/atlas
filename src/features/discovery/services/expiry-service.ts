import { prisma } from "@/lib/prisma";

/**
 * Soft-expire listings past expiresAt so they leave active discovery.
 * Safe to call from cron / admin ops.
 */
export async function markExpiredDiscoveries() {
  const now = new Date();
  const result = await prisma.discovery.updateMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      expiresAt: { lte: now },
    },
    data: { status: "EXPIRED" },
  });
  return { expiredCount: result.count };
}
