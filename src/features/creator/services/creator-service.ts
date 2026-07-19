import { prisma } from "@/lib/prisma";
import { fail, ok, type ServiceResult } from "@/services";
import {
  activateCreatorSchema,
  updateCreatorProfileSchema,
  type ActivateCreatorSchema,
  type UpdateCreatorProfileSchema,
} from "@/features/creator/schemas/creator";
import type {
  CreatorAnalytics,
  CreatorProfilePublic,
} from "@/features/creator/types/creator";
import { recomputeCreatorReputation } from "@/features/creator/services/reputation-service";
import { AuthError } from "@/lib/auth";

async function loadCreatorStats(userId: string) {
  const discoveryIds = (
    await prisma.discovery.findMany({
      where: {
        creatorId: userId,
        deletedAt: null,
        status: "PUBLISHED",
        visibility: "PUBLIC",
      },
      select: { id: true },
    })
  ).map((d) => d.id);

  const [discoveries, collections, followers, views, saves] = await Promise.all([
    Promise.resolve(discoveryIds.length),
    prisma.collection.count({
      where: {
        userId,
        deletedAt: null,
        visibility: { in: ["PUBLIC", "UNLISTED"] },
      },
    }),
    prisma.follow.count({ where: { targetType: "USER", targetId: userId } }),
    discoveryIds.length
      ? prisma.interaction.count({
          where: {
            discoveryId: { in: discoveryIds },
            type: { in: ["VIEW", "PRODUCT_VIEW", "EVENT_VIEW"] },
          },
        })
      : Promise.resolve(0),
    discoveryIds.length
      ? prisma.savedItem.count({
          where: { targetType: "DISCOVERY", targetId: { in: discoveryIds } },
        })
      : Promise.resolve(0),
  ]);

  return { discoveries, collections, followers, views, saves };
}

export async function activateCreator(
  userId: string,
  raw: ActivateCreatorSchema,
): Promise<ServiceResult<CreatorProfilePublic>> {
  const input = activateCreatorSchema.parse(raw);

  if (input.username) {
    const taken = await prisma.user.findFirst({
      where: {
        username: { equals: input.username, mode: "insensitive" },
        NOT: { id: userId },
      },
    });
    if (taken) return fail("Username is already taken", "USERNAME_TAKEN");
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.username
        ? { username: input.username.toLowerCase() }
        : {}),
    },
  });

  await prisma.profile.upsert({
    where: { userId },
    create: {
      userId,
      displayName: input.displayName ?? null,
      creatorStatus: "ACTIVE",
      creatorType: input.creatorType,
      creatorBio: input.creatorBio ?? null,
      creatorCategories: input.creatorCategories ?? [],
      creatorLocations: input.creatorLocations ?? [],
      creatorActivatedAt: new Date(),
    },
    update: {
      ...(input.displayName != null ? { displayName: input.displayName } : {}),
      creatorStatus: "ACTIVE",
      creatorType: input.creatorType,
      creatorBio: input.creatorBio ?? null,
      creatorCategories: input.creatorCategories ?? [],
      creatorLocations: input.creatorLocations ?? [],
      creatorActivatedAt: new Date(),
    },
  });

  await recomputeCreatorReputation(userId);
  const profile = await getCreatorByUserId(userId);
  if (!profile) return fail("Could not load creator profile", "NOT_FOUND");
  return ok(profile);
}

export async function updateCreatorProfile(
  userId: string,
  raw: UpdateCreatorProfileSchema,
): Promise<ServiceResult<CreatorProfilePublic>> {
  const input = updateCreatorProfileSchema.parse(raw);
  const existing = await prisma.profile.findUnique({ where: { userId } });
  if (!existing || existing.creatorStatus !== "ACTIVE") {
    return fail("Activate creator profile first", "NOT_CREATOR");
  }

  await prisma.profile.update({
    where: { userId },
    data: {
      ...(input.displayName !== undefined
        ? { displayName: input.displayName }
        : {}),
      ...(input.bio !== undefined ? { bio: input.bio } : {}),
      ...(input.creatorType ? { creatorType: input.creatorType } : {}),
      ...(input.creatorBio !== undefined
        ? { creatorBio: input.creatorBio }
        : {}),
      ...(input.creatorCategories
        ? { creatorCategories: input.creatorCategories }
        : {}),
      ...(input.creatorLocations
        ? { creatorLocations: input.creatorLocations }
        : {}),
    },
  });

  const profile = await getCreatorByUserId(userId);
  if (!profile) return fail("Creator not found", "NOT_FOUND");
  return ok(profile);
}

export async function getCreatorByUsername(
  username: string,
): Promise<CreatorProfilePublic | null> {
  const user = await prisma.user.findFirst({
    where: {
      username: { equals: username, mode: "insensitive" },
      deletedAt: null,
      status: "ACTIVE",
    },
    include: {
      profile: { include: { location: true } },
    },
  });
  if (!user?.profile || user.profile.creatorStatus !== "ACTIVE") return null;
  return toPublicCreator(user);
}

export async function getCreatorByUserId(
  userId: string,
): Promise<CreatorProfilePublic | null> {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: {
      profile: { include: { location: true } },
    },
  });
  if (!user?.profile || user.profile.creatorStatus !== "ACTIVE") return null;
  return toPublicCreator(user);
}

async function toPublicCreator(user: {
  id: string;
  username: string | null;
  avatarUrl: string | null;
  profile: {
    displayName: string | null;
    bio: string | null;
    creatorBio: string | null;
    creatorType: CreatorProfilePublic["creatorType"];
    creatorStatus: CreatorProfilePublic["creatorStatus"];
    creatorCategories: string[];
    creatorLocations: string[];
    reputationScore: number;
    localExpert: boolean;
    location: { id: string; city: string; country: string } | null;
  } | null;
}): Promise<CreatorProfilePublic> {
  const profile = user.profile!;
  const stats = await loadCreatorStats(user.id);
  return {
    id: user.id,
    username: user.username,
    displayName: profile.displayName,
    avatarUrl: user.avatarUrl,
    bio: profile.bio,
    creatorBio: profile.creatorBio,
    creatorType: profile.creatorType,
    creatorStatus: profile.creatorStatus,
    creatorCategories: profile.creatorCategories,
    creatorLocations: profile.creatorLocations,
    reputationScore: profile.reputationScore,
    localExpert: profile.localExpert,
    location: profile.location
      ? {
          id: profile.location.id,
          city: profile.location.city,
          country: profile.location.country,
        }
      : null,
    stats,
  };
}

export async function listCreatorDiscoveries(userId: string, limit = 24) {
  return prisma.discovery.findMany({
    where: {
      creatorId: userId,
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
    },
    include: {
      media: { orderBy: { sortOrder: "asc" as const } },
      category: true,
      location: true,
      place: true,
      business: true,
      creator: { include: { profile: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function listCreatorPublicCollections(userId: string) {
  return prisma.collection.findMany({
    where: {
      userId,
      deletedAt: null,
      visibility: { in: ["PUBLIC", "UNLISTED"] },
    },
    include: {
      _count: { select: { items: true } },
      items: {
        take: 1,
        orderBy: { createdAt: "desc" },
        include: {
          discovery: {
            include: {
              media: { orderBy: { sortOrder: "asc" as const }, take: 1 },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getCreatorAnalytics(
  userId: string,
): Promise<ServiceResult<CreatorAnalytics>> {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile || profile.creatorStatus !== "ACTIVE") {
    return fail("Not an active creator", "NOT_CREATOR");
  }

  await recomputeCreatorReputation(userId);
  const refreshed = await prisma.profile.findUnique({ where: { userId } });
  const stats = await loadCreatorStats(userId);

  const discoveryIds = (
    await prisma.discovery.findMany({
      where: { creatorId: userId, deletedAt: null, status: "PUBLISHED" },
      select: { id: true },
    })
  ).map((d) => d.id);

  const [shares, contacts] = await Promise.all([
    discoveryIds.length
      ? prisma.interaction.count({
          where: { discoveryId: { in: discoveryIds }, type: "SHARE" },
        })
      : Promise.resolve(0),
    discoveryIds.length
      ? prisma.interaction.count({
          where: {
            discoveryId: { in: discoveryIds },
            type: "WHATSAPP_CONTACT",
          },
        })
      : Promise.resolve(0),
  ]);

  const reputationScore = refreshed?.reputationScore ?? 0;
  const impactScore = Number(
    (
      stats.views * 0.2 +
      stats.saves * 2 +
      shares * 1.5 +
      contacts * 3 +
      stats.followers * 2
    ).toFixed(1),
  );

  return ok({
    discoveryViews: stats.views,
    saves: stats.saves,
    shares,
    contacts,
    followers: stats.followers,
    publishedDiscoveries: stats.discoveries,
    reputationScore,
    localExpert: refreshed?.localExpert ?? false,
    impactScore,
  });
}

export async function requireActiveCreator(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile || profile.creatorStatus !== "ACTIVE") {
    throw new AuthError("Activate a creator profile first", "NOT_CREATOR");
  }
  return profile;
}
