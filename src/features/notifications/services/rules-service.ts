import { prisma } from "@/lib/prisma";
import { createNotification } from "@/features/notifications/services/notification-service";

/**
 * Smart notification rules — relevant, deduped, preference-aware.
 * Atlas optimizes for valuable discoveries, not addiction.
 */

export async function notifyBusinessNewFollower(input: {
  businessId: string;
  followerId: string;
}) {
  const business = await prisma.business.findFirst({
    where: { id: input.businessId, deletedAt: null },
    select: { id: true, name: true, ownerId: true, slug: true },
  });
  if (!business || business.ownerId === input.followerId) return;

  await createNotification({
    userId: business.ownerId,
    type: "NEW_FOLLOWER",
    title: "New follower",
    message: `Someone started following ${business.name}.`,
    data: {
      businessId: business.id,
      slug: business.slug,
      followerId: input.followerId,
    },
    dedupeWindowMs: 30 * 60 * 1000,
  });
}

/**
 * User saved restaurant → restaurant creates new deal → notify user
 * User follows business → business posts update → notify user
 */
export async function notifyFollowersOfDiscovery(input: {
  discoveryId: string;
}) {
  const discovery = await prisma.discovery.findFirst({
    where: { id: input.discoveryId, deletedAt: null },
    include: { business: true },
  });
  if (!discovery?.businessId || !discovery.business) return;

  const business = discovery.business;
  const [followers, savers] = await Promise.all([
    prisma.follow.findMany({
      where: { targetType: "BUSINESS", targetId: business.id },
      select: { userId: true },
    }),
    prisma.savedItem.findMany({
      where: { targetType: "BUSINESS", targetId: business.id },
      select: { userId: true },
    }),
  ]);

  const recipientIds = new Set([
    ...followers.map((f) => f.userId),
    ...savers.map((s) => s.userId),
  ]);
  recipientIds.delete(business.ownerId);
  recipientIds.delete(discovery.creatorId);

  const isDeal = discovery.type === "DEAL";
  const type = isDeal ? "DISCOVERY_UPDATE" : "BUSINESS_UPDATE";
  const title = isDeal
    ? `New deal from ${business.name}`
    : `Update from ${business.name}`;
  const message = discovery.title;

  for (const userId of recipientIds) {
    await createNotification({
      userId,
      type,
      title,
      message,
      data: {
        discoveryId: discovery.id,
        businessId: business.id,
        discoveryType: discovery.type,
      },
      dedupeWindowMs: 12 * 60 * 60 * 1000,
    });
  }
}

export async function notifyBusinessWhatsAppContact(input: {
  discoveryId: string;
  actorUserId?: string | null;
}) {
  const discovery = await prisma.discovery.findFirst({
    where: { id: input.discoveryId, deletedAt: null },
    include: { business: true },
  });
  if (!discovery?.business) return;
  if (
    input.actorUserId &&
    discovery.business.ownerId === input.actorUserId
  ) {
    return;
  }

  await createNotification({
    userId: discovery.business.ownerId,
    type: "WHATSAPP_CONTACT",
    title: "WhatsApp contact",
    message: `Someone contacted you about “${discovery.title}”.`,
    data: {
      discoveryId: discovery.id,
      businessId: discovery.business.id,
    },
    dedupeWindowMs: 15 * 60 * 1000,
  });
}

export async function notifyBusinessPerformanceDigest(input: {
  businessId: string;
  views: number;
  contacts: number;
}) {
  const business = await prisma.business.findFirst({
    where: { id: input.businessId, deletedAt: null },
  });
  if (!business) return;

  await createNotification({
    userId: business.ownerId,
    type: "PERFORMANCE_UPDATE",
    title: "Performance update",
    message: `${business.name}: ${input.views} views and ${input.contacts} WhatsApp contacts recently.`,
    data: {
      businessId: business.id,
      views: input.views,
      contacts: input.contacts,
    },
    dedupeWindowMs: 24 * 60 * 60 * 1000,
  });
}
