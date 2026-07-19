import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type {
  NotificationType,
  NotificationChannel,
} from "@/generated/prisma/client";
import { fail, ok, type ServiceResult } from "@/services";

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  channel?: NotificationChannel;
  /** Skip if a similar notification was created within this window (ms). */
  dedupeWindowMs?: number;
};

/**
 * In-app notification create with anti-spam dedupe.
 * Channel delivery (push/email/WhatsApp) is prepared but not wired.
 */
export async function createNotification(
  input: CreateNotificationInput,
): Promise<ServiceResult<{ id: string; created: boolean }>> {
  const prefs = await ensureNotificationPreferences(input.userId);
  if (!shouldDeliver(input.type, prefs)) {
    return ok({ id: "", created: false });
  }

  const windowMs = input.dedupeWindowMs ?? 6 * 60 * 60 * 1000;
  const since = new Date(Date.now() - windowMs);
  const duplicate = await prisma.notification.findFirst({
    where: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      createdAt: { gte: since },
      deletedAt: null,
    },
    select: { id: true },
  });
  if (duplicate) {
    return ok({ id: duplicate.id, created: false });
  }

  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      data: (input.data as Prisma.InputJsonValue | undefined) ?? undefined,
      channel: input.channel ?? "IN_APP",
      status: "SENT",
    },
  });

  // Delivery foundation — providers plug in here later
  await queueDelivery({
    notificationId: notification.id,
    channel: notification.channel,
    userId: input.userId,
  });

  return ok({ id: notification.id, created: true });
}

function shouldDeliver(
  type: NotificationType,
  prefs: Awaited<ReturnType<typeof ensureNotificationPreferences>>,
) {
  if (type === "SYSTEM") return true;
  if (
    type === "DISCOVERY_UPDATE" ||
    type === "DEAL_EXPIRING" ||
    type === "FOLLOW_ACTIVITY"
  ) {
    return prefs.discoveryAlerts;
  }
  if (
    type === "BUSINESS_UPDATE" ||
    type === "NEW_FOLLOWER" ||
    type === "DISCOVERY_VIEWS" ||
    type === "WHATSAPP_CONTACT" ||
    type === "PERFORMANCE_UPDATE" ||
    type === "QUOTE_REQUEST" ||
    type === "QUOTE_ACCEPTED" ||
    type === "QUOTE_DECLINED"
  ) {
    return prefs.businessUpdates;
  }
  if (type === "QUOTE_RECEIVED") {
    return prefs.discoveryAlerts;
  }
  if (type === "EVENT_REMINDER") return prefs.eventReminders;
  return prefs.marketingNotifications;
}

/**
 * Stub delivery queue for push / email / WhatsApp Business API.
 * Resolves active device tokens for PUSH; providers (FCM/APNs/Web Push) plug in later.
 */
export async function queueDelivery(input: {
  notificationId: string;
  channel: NotificationChannel;
  userId: string;
}) {
  if (input.channel === "PUSH") {
    const prefs = await ensureNotificationPreferences(input.userId);
    if (!prefs.pushEnabled) {
      return { queued: false, provider: "noop" as const, reason: "push_disabled" };
    }
    const tokens = await prisma.deviceToken.findMany({
      where: { userId: input.userId, revokedAt: null },
      select: { id: true, platform: true, token: true },
      take: 20,
    });
    if (process.env.NODE_ENV === "development") {
      console.info("[atlas:notification:push-prep]", {
        notificationId: input.notificationId,
        devices: tokens.map((t) => ({ id: t.id, platform: t.platform })),
      });
    }
    return {
      queued: tokens.length > 0,
      provider: "noop" as const,
      deviceCount: tokens.length,
    };
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[atlas:notification:queue]", input);
  }
  return { queued: true, provider: "noop" as const };
}

export async function ensureNotificationPreferences(userId: string) {
  return prisma.notificationPreference.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function getNotificationPreferences(userId: string) {
  return ensureNotificationPreferences(userId);
}

export async function updateNotificationPreferences(
  userId: string,
  input: {
    discoveryAlerts?: boolean;
    businessUpdates?: boolean;
    eventReminders?: boolean;
    marketingNotifications?: boolean;
    pushEnabled?: boolean;
    emailEnabled?: boolean;
    whatsappEnabled?: boolean;
  },
) {
  await ensureNotificationPreferences(userId);
  return prisma.notificationPreference.update({
    where: { userId },
    data: {
      ...(input.discoveryAlerts !== undefined
        ? { discoveryAlerts: input.discoveryAlerts }
        : {}),
      ...(input.businessUpdates !== undefined
        ? { businessUpdates: input.businessUpdates }
        : {}),
      ...(input.eventReminders !== undefined
        ? { eventReminders: input.eventReminders }
        : {}),
      ...(input.marketingNotifications !== undefined
        ? { marketingNotifications: input.marketingNotifications }
        : {}),
      ...(input.pushEnabled !== undefined
        ? { pushEnabled: input.pushEnabled }
        : {}),
      ...(input.emailEnabled !== undefined
        ? { emailEnabled: input.emailEnabled }
        : {}),
      ...(input.whatsappEnabled !== undefined
        ? { whatsappEnabled: input.whatsappEnabled }
        : {}),
    },
  });
}

export async function listNotifications(userId: string, limit = 30) {
  return prisma.notification.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function countUnreadNotifications(userId: string) {
  return prisma.notification.count({
    where: {
      userId,
      deletedAt: null,
      readAt: null,
      status: { in: ["PENDING", "SENT"] },
    },
  });
}

export async function markNotificationRead(userId: string, id: string) {
  const row = await prisma.notification.findFirst({
    where: { id, userId, deletedAt: null },
  });
  if (!row) return fail("Notification not found", "NOT_FOUND");

  const updated = await prisma.notification.update({
    where: { id },
    data: { readAt: new Date(), status: "READ" },
  });
  return ok(updated);
}

export async function markAllNotificationsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, deletedAt: null, readAt: null },
    data: { readAt: new Date(), status: "READ" },
  });
  return ok({ updated: true });
}

export async function deleteNotification(userId: string, id: string) {
  const row = await prisma.notification.findFirst({
    where: { id, userId, deletedAt: null },
  });
  if (!row) return fail("Notification not found", "NOT_FOUND");

  await prisma.notification.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  return ok({ id });
}
