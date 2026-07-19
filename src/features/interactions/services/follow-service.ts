import { prisma } from "@/lib/prisma";
import type { FollowTargetType } from "@/generated/prisma/client";
import { fail, ok, type ServiceResult } from "@/services";
import { notifyBusinessNewFollower } from "@/features/notifications/services/rules-service";
import { recordSignal } from "@/features/interactions/services/save-service";

export async function toggleFollow(input: {
  userId: string;
  targetType: FollowTargetType;
  targetId: string;
}): Promise<ServiceResult<{ following: boolean }>> {
  const existing = await prisma.follow.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: input.userId,
        targetType: input.targetType,
        targetId: input.targetId,
      },
    },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
    return ok({ following: false });
  }

  await prisma.follow.create({
    data: {
      userId: input.userId,
      targetType: input.targetType,
      targetId: input.targetId,
    },
  });

  if (input.targetType === "BUSINESS") {
    await notifyBusinessNewFollower({
      businessId: input.targetId,
      followerId: input.userId,
    });
  }

  if (input.targetType === "USER") {
    // Foundation: creators can be followed; signal reserved for later ranking
    void input;
  }

  return ok({ following: true });
}

export async function isFollowing(input: {
  userId: string;
  targetType: FollowTargetType;
  targetId: string;
}) {
  const row = await prisma.follow.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: input.userId,
        targetType: input.targetType,
        targetId: input.targetId,
      },
    },
    select: { id: true },
  });
  return Boolean(row);
}

export async function countFollowers(
  targetType: FollowTargetType,
  targetId: string,
) {
  return prisma.follow.count({
    where: { targetType, targetId },
  });
}

export async function listFollows(userId: string) {
  return prisma.follow.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getFollowedBusinessDiscoveries(
  userId: string,
  limit = 12,
) {
  const follows = await prisma.follow.findMany({
    where: { userId, targetType: "BUSINESS" },
    select: { targetId: true },
  });
  const businessIds = follows.map((f) => f.targetId);
  if (businessIds.length === 0) return [];

  return prisma.discovery.findMany({
    where: {
      businessId: { in: businessIds },
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    include: {
      media: { orderBy: { sortOrder: "asc" }, take: 1 },
      business: true,
      category: true,
      location: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/** Record FOLLOW as a discovery learning signal when following via a discovery context. */
export async function recordFollowSignal(input: {
  userId: string;
  discoveryId: string;
}) {
  return recordSignal({
    userId: input.userId,
    discoveryId: input.discoveryId,
    type: "FOLLOW",
  });
}

export async function assertFollowTarget(
  targetType: FollowTargetType,
  targetId: string,
): Promise<ServiceResult<true>> {
  if (targetType === "BUSINESS") {
    const business = await prisma.business.findFirst({
      where: { id: targetId, deletedAt: null },
    });
    if (!business) return fail("Business not found", "NOT_FOUND");
    return ok(true);
  }
  if (targetType === "CATEGORY") {
    const category = await prisma.category.findFirst({
      where: { id: targetId },
    });
    if (!category) return fail("Category not found", "NOT_FOUND");
    return ok(true);
  }
  if (targetType === "PLACE") {
    const place = await prisma.place.findFirst({
      where: { id: targetId, deletedAt: null },
    });
    if (!place) return fail("Place not found", "NOT_FOUND");
    return ok(true);
  }
  if (targetType === "USER") {
    const user = await prisma.user.findFirst({
      where: { id: targetId, deletedAt: null },
    });
    if (!user) return fail("Creator not found", "NOT_FOUND");
    return ok(true);
  }
  if (targetType === "LOCATION") {
    const location = await prisma.location.findFirst({
      where: { id: targetId },
    });
    if (!location) return fail("Location not found", "NOT_FOUND");
    return ok(true);
  }
  return fail("Invalid follow target", "VALIDATION_ERROR");
}
