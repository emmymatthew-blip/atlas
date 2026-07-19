import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { LeadType } from "@/generated/prisma/client";
import { requireOwnedBusiness } from "@/features/business/services/business-service";
import { trackServerEvent } from "@/features/analytics/server";

/**
 * Customer leads foundation — WhatsApp / phone / website outcomes.
 */
export async function recordBusinessLead(input: {
  businessId: string;
  discoveryId?: string | null;
  userId?: string | null;
  type: LeadType;
  metadata?: Record<string, unknown>;
}) {
  const lead = await prisma.businessLead.create({
    data: {
      businessId: input.businessId,
      discoveryId: input.discoveryId ?? null,
      userId: input.userId ?? null,
      type: input.type,
      metadata: (input.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
    },
  });

  await prisma.businessEvent.create({
    data: {
      businessId: input.businessId,
      userId: input.userId ?? null,
      type:
        input.type === "WHATSAPP_CONTACT"
          ? "WHATSAPP_CLICK"
          : input.type === "PHONE_CLICK"
            ? "PHONE_CLICK"
            : input.type === "WEBSITE_CLICK"
              ? "WEBSITE_CLICK"
              : "LEAD_GENERATED",
      metadata: (input.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
    },
  });

  void trackServerEvent({
    event: "business_lead_generated",
    distinctId: input.userId ?? undefined,
    properties: {
      business_id: input.businessId,
      discovery_id: input.discoveryId ?? undefined,
      source: input.type,
    },
  });

  return lead;
}

export async function getLeadAnalytics(
  ownerId: string,
  businessId: string,
  periodDays = 30,
) {
  await requireOwnedBusiness(ownerId, businessId);
  const since = new Date(Date.now() - periodDays * 86400000);
  const rows = await prisma.businessLead.groupBy({
    by: ["type"],
    where: { businessId, createdAt: { gte: since } },
    _count: { _all: true },
  });

  const byType = Object.fromEntries(
    rows.map((row) => [row.type, row._count._all]),
  ) as Record<string, number>;

  const recent = await prisma.businessLead.findMany({
    where: { businessId, createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      type: true,
      createdAt: true,
      discoveryId: true,
    },
  });

  return {
    periodDays,
    total: rows.reduce((sum, row) => sum + row._count._all, 0),
    byType: {
      whatsapp: byType.WHATSAPP_CONTACT ?? 0,
      phone: byType.PHONE_CLICK ?? 0,
      website: byType.WEBSITE_CLICK ?? 0,
      profileInterest: byType.PROFILE_INTEREST ?? 0,
      quoteRequest: byType.QUOTE_REQUEST ?? 0,
    },
    recent,
  };
}
