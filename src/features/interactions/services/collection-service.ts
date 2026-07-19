import { prisma } from "@/lib/prisma";
import { fail, ok, type ServiceResult } from "@/services";
import type { Collection } from "@/generated/prisma/client";

export const DEFAULT_COLLECTIONS = [
  "My saved places",
  "My weekend plans",
  "My shopping list",
] as const;

export async function ensureDefaultCollections(userId: string) {
  const existing = await prisma.collection.findMany({
    where: { userId, deletedAt: null },
    select: { name: true },
  });
  const names = new Set(existing.map((c) => c.name));
  const missing = DEFAULT_COLLECTIONS.filter((name) => !names.has(name));
  if (missing.length === 0) return;

  await prisma.collection.createMany({
    data: missing.map((name) => ({ userId, name })),
  });
}

export async function listCollections(userId: string) {
  await ensureDefaultCollections(userId);
  return prisma.collection.findMany({
    where: { userId, deletedAt: null },
    include: {
      _count: { select: { items: true } },
      items: {
        take: 1,
        orderBy: { createdAt: "desc" },
        include: {
          discovery: {
            include: {
              media: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function createCollection(
  userId: string,
  name: string,
): Promise<ServiceResult<Collection>> {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return fail("Collection name is too short", "VALIDATION_ERROR");
  }

  const collection = await prisma.collection.create({
    data: { userId, name: trimmed.slice(0, 80) },
  });
  return ok(collection);
}

export async function getCollection(userId: string, collectionId: string) {
  return prisma.collection.findFirst({
    where: { id: collectionId, userId, deletedAt: null },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: {
          discovery: {
            include: {
              media: {
                where: { type: { in: ["IMAGE", "VIDEO"] } },
                orderBy: { sortOrder: "asc" },
              },
              category: true,
              location: true,
              business: true,
              place: true,
              creator: {
                select: {
                  username: true,
                  avatarUrl: true,
                  profile: { select: { displayName: true } },
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function addDiscoveryToCollection(input: {
  userId: string;
  collectionId: string;
  discoveryId: string;
}): Promise<ServiceResult<{ added: boolean }>> {
  const collection = await prisma.collection.findFirst({
    where: {
      id: input.collectionId,
      userId: input.userId,
      deletedAt: null,
    },
  });
  if (!collection) return fail("Collection not found", "NOT_FOUND");

  const discovery = await prisma.discovery.findFirst({
    where: { id: input.discoveryId, deletedAt: null },
  });
  if (!discovery) return fail("Discovery not found", "NOT_FOUND");

  try {
    await prisma.collectionItem.create({
      data: {
        collectionId: input.collectionId,
        discoveryId: input.discoveryId,
      },
    });
    return ok({ added: true });
  } catch {
    return ok({ added: false });
  }
}

export async function removeDiscoveryFromCollection(input: {
  userId: string;
  collectionId: string;
  discoveryId: string;
}): Promise<ServiceResult<{ removed: boolean }>> {
  const collection = await prisma.collection.findFirst({
    where: {
      id: input.collectionId,
      userId: input.userId,
      deletedAt: null,
    },
  });
  if (!collection) return fail("Collection not found", "NOT_FOUND");

  const result = await prisma.collectionItem.deleteMany({
    where: {
      collectionId: input.collectionId,
      discoveryId: input.discoveryId,
    },
  });
  return ok({ removed: result.count > 0 });
}

export async function deleteCollection(userId: string, collectionId: string) {
  const collection = await prisma.collection.findFirst({
    where: { id: collectionId, userId, deletedAt: null },
  });
  if (!collection) return fail("Collection not found", "NOT_FOUND");

  await prisma.collection.update({
    where: { id: collectionId },
    data: { deletedAt: new Date() },
  });
  return ok({ id: collectionId });
}
