import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { BusinessAnalytics } from "@/features/business/types";
import { requireOwnedBusiness } from "@/features/business/services/business-service";

/**
 * Business value is measured through discovery actions and contacts.
 */
export async function getBusinessAnalytics(
  ownerId: string,
  businessId: string,
  periodDays = 30,
): Promise<BusinessAnalytics> {
  await requireOwnedBusiness(ownerId, businessId);

  const since = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);

  const discoveries = await prisma.discovery.findMany({
    where: { businessId, deletedAt: null },
    select: { id: true },
  });
  const discoveryIds = discoveries.map((d) => d.id);

  const [profileViews, whatsappBusiness, interactionGroups] = await Promise.all([
    prisma.businessEvent.count({
      where: {
        businessId,
        type: "PROFILE_VIEW",
        createdAt: { gte: since },
      },
    }),
    prisma.businessEvent.count({
      where: {
        businessId,
        type: "WHATSAPP_CLICK",
        createdAt: { gte: since },
      },
    }),
    discoveryIds.length
      ? prisma.interaction.groupBy({
          by: ["type"],
          where: {
            discoveryId: { in: discoveryIds },
            createdAt: { gte: since },
            type: {
              in: ["VIEW", "SAVE", "SHARE", "WHATSAPP_CONTACT"],
            },
          },
          _count: { _all: true },
        })
      : Promise.resolve([]),
  ]);

  const counts = Object.fromEntries(
    interactionGroups.map((row) => [row.type, row._count._all]),
  ) as Record<string, number>;

  return {
    profileViews,
    discoveryViews: counts.VIEW ?? 0,
    saves: counts.SAVE ?? 0,
    shares: counts.SHARE ?? 0,
    whatsappClicks:
      (counts.WHATSAPP_CONTACT ?? 0) + whatsappBusiness,
    discoveryCount: discoveries.length,
    periodDays,
  };
}

export async function trackBusinessEvent(input: {
  businessId: string;
  userId?: string | null;
  type:
    | "PROFILE_VIEW"
    | "WHATSAPP_CLICK"
    | "PHONE_CLICK"
    | "WEBSITE_CLICK"
    | "LEAD_GENERATED";
  metadata?: Record<string, unknown>;
}) {
  return prisma.businessEvent.create({
    data: {
      businessId: input.businessId,
      userId: input.userId ?? null,
      type: input.type,
      metadata: (input.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
    },
  });
}
