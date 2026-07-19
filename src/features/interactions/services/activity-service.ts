import { prisma } from "@/lib/prisma";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import type {
  ActivityFeedResponse,
  ActivityItem,
  ActivityTab,
} from "@/features/interactions/types/activity";
import {
  isHighPriorityNotification,
  kindFromDiscoveryType,
  kindFromNotificationType,
  kindFromQuoteStatus,
  labelForDiscoveryType,
  quoteStatusLabel,
} from "@/features/interactions/utils/activity-timeline";

function pickMedia(
  media: Array<{ url: string; thumbnailUrl: string | null }>,
) {
  const first = media[0];
  return first?.thumbnailUrl || first?.url || null;
}

function decodeCursor(cursor?: string | null) {
  if (!cursor) return null;
  const date = new Date(cursor);
  return Number.isNaN(date.getTime()) ? null : date;
}

function paginateItems(items: ActivityItem[], cursor: Date | null, limit: number) {
  const sorted = [...items].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const filtered = cursor
    ? sorted.filter((item) => new Date(item.createdAt).getTime() < cursor.getTime())
    : sorted;
  const page = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;
  const nextCursor = page.length
    ? page[page.length - 1]!.createdAt
    : null;
  return { items: page, hasMore, nextCursor };
}

async function loadSavedItems(
  userId: string,
  limit: number,
): Promise<ActivityItem[]> {
  const saves = await prisma.savedItem.findMany({
    where: { userId, targetType: "DISCOVERY" },
    orderBy: { createdAt: "desc" },
    take: Math.min(limit * 2, 80),
  });
  if (saves.length === 0) return [];

  const discoveries = await prisma.discovery.findMany({
    where: {
      id: { in: saves.map((s) => s.targetId) },
      deletedAt: null,
    },
    include: {
      media: { orderBy: { sortOrder: "asc" }, take: 1 },
      business: { select: { id: true, name: true, slug: true } },
      category: { select: { name: true } },
      creator: { select: { username: true, profile: { select: { displayName: true } } } },
    },
  });
  const byId = new Map(discoveries.map((d) => [d.id, d]));

  return saves.flatMap((save) => {
    const discovery = byId.get(save.targetId);
    if (!discovery) return [];
    const provider =
      discovery.business?.name ||
      discovery.creator?.profile?.displayName ||
      discovery.creator?.username ||
      null;
    return [
      {
        id: `save:${save.id}`,
        kind: "saved_item" as const,
        title: discovery.title,
        subtitle: [discovery.category?.name, provider]
          .filter(Boolean)
          .join(" · ") || provider,
        body: "Saved for later",
        createdAt: save.createdAt.toISOString(),
        href: discoveryDetailHref({
          id: discovery.id,
          type: discovery.type,
        }),
        thumbnailUrl: pickMedia(discovery.media),
        priority: "normal" as const,
        badge: "Saved",
        discoveryId: discovery.id,
        businessId: discovery.business?.id ?? null,
      },
    ];
  });
}

async function loadFollowingItems(
  userId: string,
  limit: number,
): Promise<ActivityItem[]> {
  const follows = await prisma.follow.findMany({
    where: { userId, targetType: "BUSINESS" },
    select: { targetId: true },
  });
  const businessIds = follows.map((f) => f.targetId);
  if (businessIds.length === 0) return [];

  const discoveries = await prisma.discovery.findMany({
    where: {
      businessId: { in: businessIds },
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    include: {
      media: { orderBy: { sortOrder: "asc" }, take: 1 },
      business: { select: { id: true, name: true, slug: true } },
      category: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: Math.min(limit * 2, 80),
  });

  return discoveries.map((discovery) => ({
    id: `follow:${discovery.id}`,
    kind: kindFromDiscoveryType(discovery.type),
    title: discovery.title,
    subtitle: discovery.business?.name ?? "Business",
    body: labelForDiscoveryType(discovery.type),
    createdAt: discovery.createdAt.toISOString(),
    href: discoveryDetailHref({
      id: discovery.id,
      type: discovery.type,
    }),
    thumbnailUrl: pickMedia(discovery.media),
    priority: "normal" as const,
    badge: labelForDiscoveryType(discovery.type),
    discoveryId: discovery.id,
    businessId: discovery.business?.id ?? null,
  }));
}

async function loadQuoteItems(userId: string): Promise<ActivityItem[]> {
  const rows = await prisma.quoteRequest.findMany({
    where: { customerId: userId, deletedAt: null },
    include: {
      business: { select: { id: true, name: true, slug: true } },
      discovery: {
        select: {
          id: true,
          title: true,
          type: true,
          media: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
      quotes: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true, createdAt: true, status: true },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 40,
  });

  return rows.map((row) => {
    const kind = kindFromQuoteStatus(row.status);
    const latestQuote = row.quotes[0];
    const stamp =
      latestQuote?.createdAt ?? row.updatedAt ?? row.createdAt;
    const provider = row.business?.name ?? "Provider";
    return {
      id: `quote:${row.id}`,
      kind,
      title: row.title || row.discovery?.title || "Quote request",
      subtitle: provider,
      body: quoteStatusLabel(row.status),
      createdAt: stamp.toISOString(),
      href: `/quotes/${row.id}`,
      thumbnailUrl: row.discovery ? pickMedia(row.discovery.media) : null,
      priority:
        row.status === "QUOTE_SENT" || row.status === "EXPIRED"
          ? ("high" as const)
          : ("normal" as const),
      badge: quoteStatusLabel(row.status),
      discoveryId: row.discoveryId,
      businessId: row.businessId,
      quoteRequestId: row.id,
    };
  });
}

async function loadAlertItems(userId: string): Promise<ActivityItem[]> {
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return notifications.map((n) => {
    const data = (n.data ?? {}) as Record<string, unknown>;
    const discoveryId =
      typeof data.discoveryId === "string" ? data.discoveryId : null;
    const quoteRequestId =
      typeof data.quoteRequestId === "string"
        ? data.quoteRequestId
        : typeof data.requestId === "string"
          ? data.requestId
          : null;
    const businessSlug =
      typeof data.businessSlug === "string" ? data.businessSlug : null;

    let href = "/activity?tab=alerts";
    if (quoteRequestId) href = `/quotes/${quoteRequestId}`;
    else if (discoveryId) href = `/discoveries/${discoveryId}`;
    else if (businessSlug) href = `/business/${businessSlug}`;

    const high = isHighPriorityNotification(n.type);

    return {
      id: `alert:${n.id}`,
      kind: kindFromNotificationType(n.type),
      title: n.title,
      subtitle: high ? "Priority alert" : "Update",
      body: n.message,
      createdAt: n.createdAt.toISOString(),
      href,
      thumbnailUrl: null,
      priority: high ? ("high" as const) : ("normal" as const),
      badge: n.readAt ? null : "New",
      discoveryId,
      quoteRequestId,
      notificationId: n.id,
    };
  });
}

async function loadCollectionsPreview(userId: string) {
  const collections = await prisma.collection.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: 4,
    include: {
      _count: { select: { items: true } },
      items: {
        take: 1,
        orderBy: { createdAt: "desc" },
        include: {
          discovery: {
            select: {
              media: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
      },
    },
  });

  return collections.map((c) => ({
    id: c.id,
    name: c.name,
    itemCount: c._count.items,
    coverUrl: pickMedia(c.items[0]?.discovery.media ?? []),
  }));
}

function mergeUnique(items: ActivityItem[]) {
  const seen = new Set<string>();
  const out: ActivityItem[] = [];
  for (const item of items) {
    // Prefer kind+entity uniqueness for all-tab (avoid duplicate quote+alert)
    const key =
      item.quoteRequestId != null
        ? `qr:${item.quoteRequestId}`
        : item.discoveryId != null && item.kind !== "saved_item"
          ? `d:${item.discoveryId}:${item.kind}`
          : item.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export async function getActivityFeed(input: {
  userId: string;
  tab: ActivityTab;
  cursor?: string | null;
  limit?: number;
}): Promise<ActivityFeedResponse> {
  const limit = Math.min(Math.max(input.limit ?? 15, 1), 40);
  const cursor = decodeCursor(input.cursor);

  const [unreadAlerts, collectionsPreview] = await Promise.all([
    prisma.notification.count({
      where: { userId: input.userId, readAt: null },
    }),
    loadCollectionsPreview(input.userId),
  ]);

  let raw: ActivityItem[] = [];

  if (input.tab === "saved") {
    raw = await loadSavedItems(input.userId, limit);
  } else if (input.tab === "following") {
    raw = await loadFollowingItems(input.userId, limit);
  } else if (input.tab === "quotes") {
    raw = await loadQuoteItems(input.userId);
  } else if (input.tab === "alerts") {
    raw = await loadAlertItems(input.userId);
  } else {
    const [saves, following, quotes, alerts] = await Promise.all([
      loadSavedItems(input.userId, 20),
      loadFollowingItems(input.userId, 20),
      loadQuoteItems(input.userId),
      loadAlertItems(input.userId),
    ]);
    raw = mergeUnique([...saves, ...following, ...quotes, ...alerts]);
  }

  const page = paginateItems(raw, cursor, limit);

  return {
    ...page,
    unreadAlerts,
    collectionsPreview,
  };
}
