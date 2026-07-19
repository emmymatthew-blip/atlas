import { prisma } from "@/lib/prisma";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { computeCompletenessScore } from "@/features/business/utils/trust";
import type {
  HubAction,
  HubBusinessPreview,
  HubCollectionPreview,
  HubDiscoveryPreview,
  HubRole,
  HubSpace,
  HubStat,
  JourneyStep,
  PersonalHubData,
} from "@/features/profile/types/hub";

function pickMedia(
  media: Array<{ url: string; thumbnailUrl: string | null }>,
) {
  const first = media[0];
  return first?.thumbnailUrl || first?.url || null;
}

function computeProfileCompletion(input: {
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  username: string | null;
  locationId: string | null;
  interests: string[];
}) {
  const checks = [
    Boolean(input.displayName?.trim()),
    Boolean(input.avatarUrl),
    Boolean(input.bio && input.bio.trim().length >= 10),
    Boolean(input.username),
    Boolean(input.locationId),
    input.interests.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function resolveRole(input: {
  isCreator: boolean;
  businessCount: number;
}): HubRole {
  if (input.isCreator && input.businessCount > 0) return "Creator + Business";
  if (input.businessCount > 0) return "Business Owner";
  if (input.isCreator) return "Creator";
  return "Explorer";
}

export async function getPersonalHub(userId: string): Promise<PersonalHubData> {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { profile: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const [
    publishedDiscoveries,
    draftCount,
    serviceCount,
    discoveryViews,
    saveCount,
    collectionRows,
    followCount,
    ownedBusinesses,
    customerQuotes,
    providerOpenQuotes,
    unreadAlerts,
    recentSaves,
    recentQuotes,
  ] = await Promise.all([
    prisma.discovery.findMany({
      where: {
        creatorId: userId,
        deletedAt: null,
        status: "PUBLISHED",
      },
      include: {
        media: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.discovery.count({
      where: {
        creatorId: userId,
        deletedAt: null,
        status: "DRAFT",
      },
    }),
    prisma.discovery.count({
      where: {
        creatorId: userId,
        deletedAt: null,
        status: "PUBLISHED",
        type: "SERVICE",
      },
    }),
    prisma.interaction.count({
      where: {
        type: { in: ["VIEW", "PRODUCT_VIEW", "EVENT_VIEW", "JOB_VIEW", "PROPERTY_VIEW"] },
        discovery: { creatorId: userId, deletedAt: null },
      },
    }),
    prisma.savedItem.count({ where: { userId } }),
    prisma.collection.findMany({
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
    }),
    prisma.follow.count({ where: { userId } }),
    prisma.business.findMany({
      where: { ownerId: userId, deletedAt: null },
      include: { category: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    prisma.quoteRequest.count({
      where: { customerId: userId, deletedAt: null },
    }),
    prisma.quoteRequest.count({
      where: {
        deletedAt: null,
        status: { in: ["REQUESTED", "VIEWED"] },
        OR: [
          { providerId: userId },
          {
            business: { ownerId: userId, deletedAt: null },
          },
        ],
      },
    }),
    prisma.notification.count({
      where: { userId, readAt: null },
    }),
    prisma.savedItem.findMany({
      where: { userId, targetType: "DISCOVERY" },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.quoteRequest.findMany({
      where: { customerId: userId, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 2,
      include: {
        business: { select: { name: true } },
        discovery: { select: { title: true } },
      },
    }),
  ]);

  const isCreator = user.profile?.creatorStatus === "ACTIVE";
  const publishedCount = await prisma.discovery.count({
    where: {
      creatorId: userId,
      deletedAt: null,
      status: "PUBLISHED",
    },
  });

  const receivedQuote = await prisma.quoteRequest.findFirst({
    where: {
      deletedAt: null,
      OR: [
        { customerId: userId, status: { in: ["QUOTE_SENT", "CUSTOMER_ACCEPTED", "COMPLETED"] } },
        { providerId: userId },
        { business: { ownerId: userId } },
      ],
    },
    select: { id: true },
  });

  const journeySteps: JourneyStep[] = [
    {
      id: "account_created",
      label: "Account created",
      done: true,
    },
    {
      id: "first_discovery",
      label: "First discovery published",
      done: publishedCount > 0,
      href: publishedCount > 0 ? undefined : "/create",
    },
    {
      id: "first_business",
      label: "Create your first business",
      done: ownedBusinesses.length > 0,
      href: ownedBusinesses.length > 0 ? "/business/dashboard" : "/business/create",
    },
    {
      id: "first_service",
      label: "Publish your first service",
      done: serviceCount > 0,
      href: serviceCount > 0 ? undefined : "/create",
    },
    {
      id: "first_quote",
      label: "Receive your first quote",
      done: Boolean(receivedQuote),
      href: receivedQuote ? "/quotes" : "/search",
    },
    {
      id: "views_100",
      label: "Reach 100 discovery views",
      done: discoveryViews >= 100,
      href: discoveryViews >= 100 ? undefined : "/create",
    },
  ];

  const journeyDone = journeySteps.filter((s) => s.done).length;
  const journeyPercent = Math.round((journeyDone / journeySteps.length) * 100);

  const profileCompletion = computeProfileCompletion({
    displayName: user.profile?.displayName ?? null,
    avatarUrl: user.avatarUrl,
    bio: user.profile?.bio ?? null,
    username: user.username,
    locationId: user.profile?.locationId ?? null,
    interests: user.profile?.interests ?? [],
  });

  const role = resolveRole({
    isCreator,
    businessCount: ownedBusinesses.length,
  });

  const stats: HubStat[] = [];
  if (publishedCount > 0) {
    stats.push({
      key: "discoveries",
      label: "Discoveries",
      value: publishedCount,
      href: isCreator && user.username ? `/creator/${user.username}` : "/create",
    });
  }
  if (draftCount > 0) {
    stats.push({
      key: "drafts",
      label: "Drafts",
      value: draftCount,
      href: "/create",
    });
  }
  if (saveCount > 0) {
    stats.push({
      key: "saved",
      label: "Saved",
      value: saveCount,
      href: "/activity?tab=saved",
    });
  }
  if (collectionRows.length > 0) {
    stats.push({
      key: "collections",
      label: "Collections",
      value: collectionRows.length,
      href: "/collections",
    });
  }
  if (ownedBusinesses.length > 0) {
    stats.push({
      key: "businesses",
      label: "Businesses",
      value: ownedBusinesses.length,
      href: "/business/dashboard",
    });
  }
  if (followCount > 0) {
    stats.push({
      key: "following",
      label: "Following",
      value: followCount,
      href: "/activity?tab=following",
    });
  }
  if (customerQuotes > 0 || providerOpenQuotes > 0) {
    stats.push({
      key: "quotes",
      label: "Quotes",
      value: customerQuotes + providerOpenQuotes,
      href: providerOpenQuotes > 0 ? "/business/quotes" : "/quotes",
    });
  }

  const actions: HubAction[] = [];
  if (draftCount > 0) {
    actions.push({
      id: "continue_draft",
      title: "Continue unfinished draft",
      description: `You have ${draftCount} draft${draftCount === 1 ? "" : "s"} waiting.`,
      href: "/create",
      tone: "urgent",
    });
  }
  if (providerOpenQuotes > 0) {
    actions.push({
      id: "respond_quote",
      title: "Respond to quote requests",
      description: `${providerOpenQuotes} request${providerOpenQuotes === 1 ? "" : "s"} need your reply.`,
      href: "/business/quotes",
      tone: "urgent",
    });
  }

  const incompleteBusiness = ownedBusinesses.find(
    (b) => computeCompletenessScore(b) < 70,
  );
  if (incompleteBusiness) {
    actions.push({
      id: "finish_business",
      title: "Finish business profile",
      description: `${incompleteBusiness.name} still needs a stronger profile.`,
      href: `/business/${incompleteBusiness.slug}`,
    });
  }

  if (!isCreator) {
    actions.push({
      id: "become_creator",
      title: "Complete creator profile",
      description: "Publish as a creator and grow your presence on Atlas.",
      href: "/creator/become",
    });
  } else if (profileCompletion < 80) {
    actions.push({
      id: "complete_profile",
      title: "Complete your profile",
      description: "Add a bio, photo, and location so people recognize you.",
      href: "/profile#settings",
    });
  }

  if (unreadAlerts > 0) {
    actions.push({
      id: "view_activity",
      title: "View new activity",
      description: `${unreadAlerts} unread alert${unreadAlerts === 1 ? "" : "s"} waiting.`,
      href: "/activity?tab=alerts",
      tone: "urgent",
    });
  }

  if (actions.length === 0 && publishedCount === 0) {
    actions.push({
      id: "first_publish",
      title: "Publish your first discovery",
      description: "Share a service, product, event, or opportunity.",
      href: "/create",
    });
  }

  const spaces: HubSpace[] = [
    {
      id: "creator",
      title: "Creator",
      description: isCreator
        ? "Manage discoveries and drafts"
        : "Start publishing as a creator",
      status: isCreator
        ? `${publishedCount} published`
        : "Not set up",
      href: isCreator
        ? user.username
          ? `/creator/${user.username}`
          : "/creator/dashboard"
        : "/creator/become",
    },
    {
      id: "business",
      title: "Business",
      description:
        ownedBusinesses.length > 0
          ? "Manage businesses and quote requests"
          : "Create a business storefront",
      status:
        ownedBusinesses.length > 0
          ? `${ownedBusinesses.length} business${ownedBusinesses.length === 1 ? "" : "es"}`
          : "Not set up",
      href:
        ownedBusinesses.length > 0
          ? "/business/dashboard"
          : "/business/create",
    },
    {
      id: "collections",
      title: "Collections",
      description: "Organize saved discoveries",
      status:
        collectionRows.length > 0
          ? `${collectionRows.length} collection${collectionRows.length === 1 ? "" : "s"}`
          : "Empty",
      href: "/collections",
    },
    {
      id: "activity",
      title: "Activity",
      description: "Recent updates and notifications",
      status: unreadAlerts > 0 ? `${unreadAlerts} unread` : "Up to date",
      href: "/activity",
    },
  ];

  // Recent activity (concise, max 5)
  const recentActivity: PersonalHubData["recentActivity"] = [];

  for (const quote of recentQuotes.slice(0, 2)) {
    recentActivity.push({
      id: `quote:${quote.id}`,
      title: quote.title || quote.discovery?.title || "Quote update",
      subtitle: quote.business?.name
        ? `Quote · ${quote.business.name}`
        : "Quote activity",
      createdAt: quote.updatedAt.toISOString(),
      href: `/quotes/${quote.id}`,
    });
  }

  const saveDiscoveryIds = recentSaves.map((s) => s.targetId);
  if (saveDiscoveryIds.length > 0) {
    const savedDiscoveries = await prisma.discovery.findMany({
      where: { id: { in: saveDiscoveryIds }, deletedAt: null },
      select: { id: true, title: true, type: true },
    });
    const byId = new Map(savedDiscoveries.map((d) => [d.id, d]));
    for (const save of recentSaves) {
      const d = byId.get(save.targetId);
      if (!d) continue;
      recentActivity.push({
        id: `save:${save.id}`,
        title: d.title,
        subtitle: "Saved discovery",
        createdAt: save.createdAt.toISOString(),
        href: discoveryDetailHref({ id: d.id, type: d.type }),
      });
    }
  }

  for (const discovery of publishedDiscoveries.slice(0, 2)) {
    recentActivity.push({
      id: `pub:${discovery.id}`,
      title: discovery.title,
      subtitle: "Published discovery",
      createdAt: discovery.createdAt.toISOString(),
      href: discoveryDetailHref({
        id: discovery.id,
        type: discovery.type,
      }),
    });
  }

  for (const business of ownedBusinesses.slice(0, 1)) {
    recentActivity.push({
      id: `biz:${business.id}`,
      title: business.name,
      subtitle: "Your business",
      createdAt: business.createdAt.toISOString(),
      href: `/business/${business.slug}`,
    });
  }

  recentActivity.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const discoveries: HubDiscoveryPreview[] = publishedDiscoveries
    .slice(0, 4)
    .map((d) => ({
      id: d.id,
      title: d.title,
      type: d.type,
      thumbnailUrl: pickMedia(d.media),
      href: discoveryDetailHref({ id: d.id, type: d.type }),
    }));

  const businesses: HubBusinessPreview[] = ownedBusinesses.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    logoUrl: b.logoUrl,
    categoryName: b.category?.name ?? null,
    verified: b.verified,
    status: b.publishedAt ? "Published" : "Draft",
  }));

  const collections: HubCollectionPreview[] = collectionRows.map((c) => ({
    id: c.id,
    name: c.name,
    itemCount: c._count.items,
    coverUrl: pickMedia(c.items[0]?.discovery.media ?? []),
  }));

  return {
    identity: {
      displayName:
        user.profile?.displayName?.trim() ||
        user.username ||
        "Atlas explorer",
      email: user.email,
      avatarUrl: user.avatarUrl,
      username: user.username,
      role,
      joinedAt: user.createdAt.toISOString(),
      profileCompletion,
      editHref: "/profile#settings",
    },
    journey: {
      percent: journeyPercent,
      steps: journeySteps,
    },
    stats,
    actions: actions.slice(0, 4),
    spaces,
    recentActivity: recentActivity.slice(0, 5),
    creator: {
      isCreator,
      username: user.username,
      discoveries,
      draftCount,
    },
    businesses,
    collections,
    unreadAlerts,
  };
}
