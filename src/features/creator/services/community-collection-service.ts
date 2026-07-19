import { prisma } from "@/lib/prisma";
import { fail, ok, type ServiceResult } from "@/services";
import { shareableCollectionSchema } from "@/features/creator/schemas/creator";
import { slugifyCollection } from "@/features/creator/utils/creator";

/**
 * Community / shareable collections — "My Abuja Food Guide", etc.
 */
export async function createShareableCollection(
  userId: string,
  raw: unknown,
): Promise<ServiceResult<{ id: string; slug: string | null; name: string }>> {
  const input = shareableCollectionSchema.parse(raw);
  const baseSlug = slugifyCollection(input.name) || "guide";
  let slug: string | null =
    input.visibility === "PRIVATE" ? null : `${baseSlug}-${Date.now().toString(36)}`;

  if (slug) {
    const clash = await prisma.collection.findUnique({ where: { slug } });
    if (clash) slug = `${baseSlug}-${Math.random().toString(36).slice(2, 7)}`;
  }

  const collection = await prisma.collection.create({
    data: {
      userId,
      name: input.name,
      description: input.description ?? null,
      visibility: input.visibility,
      slug,
    },
  });

  return ok({
    id: collection.id,
    slug: collection.slug,
    name: collection.name,
  });
}

export async function updateCollectionVisibility(
  userId: string,
  collectionId: string,
  visibility: "PUBLIC" | "UNLISTED" | "PRIVATE",
  description?: string | null,
) {
  const existing = await prisma.collection.findFirst({
    where: { id: collectionId, userId, deletedAt: null },
  });
  if (!existing) return fail("Collection not found", "NOT_FOUND");

  let slug = existing.slug;
  if (visibility !== "PRIVATE" && !slug) {
    slug = `${slugifyCollection(existing.name)}-${Date.now().toString(36)}`;
  }
  if (visibility === "PRIVATE") {
    slug = null;
  }

  const updated = await prisma.collection.update({
    where: { id: collectionId },
    data: {
      visibility,
      slug,
      ...(description !== undefined ? { description } : {}),
    },
  });

  return ok(updated);
}

export async function getPublicCollectionBySlug(slug: string) {
  return prisma.collection.findFirst({
    where: {
      slug,
      deletedAt: null,
      visibility: { in: ["PUBLIC", "UNLISTED"] },
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatarUrl: true,
          profile: {
            select: {
              displayName: true,
              reputationScore: true,
              localExpert: true,
              creatorStatus: true,
            },
          },
        },
      },
      items: {
        orderBy: { createdAt: "desc" },
        include: {
          discovery: {
            include: {
              media: { orderBy: { sortOrder: "asc" as const } },
              category: true,
              location: true,
              place: true,
              business: true,
            },
          },
        },
      },
    },
  });
}
