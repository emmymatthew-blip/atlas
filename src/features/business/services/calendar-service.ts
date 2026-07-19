import { prisma } from "@/lib/prisma";
import { fail, ok } from "@/services";
import { requireOwnedBusiness } from "@/features/business/services/business-service";
import { scheduleDiscoverySchema } from "@/features/business/schemas/growth";
import type { CalendarItem } from "@/features/business/types/growth";

/**
 * Content calendar — schedule discoveries + view planned campaigns.
 */
export async function scheduleDiscoveryPublish(
  ownerId: string,
  businessId: string,
  raw: unknown,
) {
  await requireOwnedBusiness(ownerId, businessId);
  const input = scheduleDiscoverySchema.parse(raw);

  const discovery = await prisma.discovery.findFirst({
    where: { id: input.discoveryId, businessId, deletedAt: null },
  });
  if (!discovery) return fail("Discovery not found", "NOT_FOUND");

  if (input.scheduledAt <= new Date()) {
    const published = await prisma.discovery.update({
      where: { id: discovery.id },
      data: {
        status: "PUBLISHED",
        scheduledAt: null,
      },
    });
    return ok(published);
  }

  const scheduled = await prisma.discovery.update({
    where: { id: discovery.id },
    data: {
      status: "SCHEDULED",
      scheduledAt: input.scheduledAt,
    },
  });
  return ok(scheduled);
}

/**
 * Promote due scheduled discoveries to PUBLISHED (call from job/API).
 */
export async function publishDueScheduledDiscoveries(limit = 20) {
  const due = await prisma.discovery.findMany({
    where: {
      status: "SCHEDULED",
      deletedAt: null,
      scheduledAt: { lte: new Date() },
    },
    take: limit,
  });

  for (const row of due) {
    await prisma.discovery.update({
      where: { id: row.id },
      data: { status: "PUBLISHED", scheduledAt: null },
    });
  }

  return { published: due.length };
}

export async function getBusinessContentCalendar(
  ownerId: string,
  businessId: string,
): Promise<CalendarItem[]> {
  await requireOwnedBusiness(ownerId, businessId);

  const [scheduled, campaigns] = await Promise.all([
    prisma.discovery.findMany({
      where: {
        businessId,
        deletedAt: null,
        OR: [
          { status: "SCHEDULED" },
          { scheduledAt: { not: null } },
        ],
      },
      select: {
        id: true,
        title: true,
        status: true,
        scheduledAt: true,
        createdAt: true,
      },
      orderBy: { scheduledAt: "asc" },
      take: 40,
    }),
    prisma.campaign.findMany({
      where: {
        businessId,
        status: { in: ["SCHEDULED", "ACTIVE", "DRAFT"] },
      },
      select: {
        id: true,
        name: true,
        status: true,
        startsAt: true,
        discoveryId: true,
      },
      orderBy: { startsAt: "asc" },
      take: 40,
    }),
  ]);

  const items: CalendarItem[] = [
    ...scheduled.map((d) => ({
      id: d.id,
      kind: "discovery" as const,
      title: d.title,
      status: d.status,
      at: (d.scheduledAt ?? d.createdAt).toISOString(),
      discoveryId: d.id,
    })),
    ...campaigns.map((c) => ({
      id: c.id,
      kind: "campaign" as const,
      title: c.name,
      status: c.status,
      at: c.startsAt.toISOString(),
      campaignId: c.id,
      discoveryId: c.discoveryId,
    })),
  ];

  return items.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );
}
