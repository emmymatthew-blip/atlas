import { prisma } from "@/lib/prisma";
import { AuthError } from "@/lib/auth";
import {
  DiscoveryCreateSchema,
  DiscoveryUpdateSchema,
  type CreateDiscoveryInput,
  type UpdateDiscoveryInput,
} from "@/features/discovery/schemas";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { fail, ok, type ServiceResult } from "@/services";
import { Prisma } from "@/generated/prisma/client";

const discoveryInclude = {
  media: { orderBy: { sortOrder: "asc" as const } },
  category: true,
  location: true,
  place: true,
  business: true,
  creator: {
    include: {
      profile: true,
    },
  },
};

async function assertBusinessOwnership(
  userId: string,
  businessId: string | null | undefined,
) {
  if (!businessId) return;

  const business = await prisma.business.findFirst({
    where: { id: businessId, deletedAt: null },
    select: { ownerId: true },
  });

  if (!business) {
    throw new AuthError("Business not found.", "NOT_FOUND");
  }

  if (business.ownerId !== userId) {
    throw new AuthError(
      "You can only publish for businesses you own.",
      "FORBIDDEN",
    );
  }
}

async function assertDiscoveryAccess(
  userId: string,
  discoveryId: string,
): Promise<DiscoveryWithRelations> {
  const discovery = await prisma.discovery.findFirst({
    where: { id: discoveryId, deletedAt: null },
    include: discoveryInclude,
  });

  if (!discovery) {
    throw new AuthError("Discovery not found.", "NOT_FOUND");
  }

  const ownsAsCreator = discovery.creatorId === userId;
  const ownsAsBusiness =
    discovery.businessId != null &&
    discovery.business?.ownerId === userId;

  if (!ownsAsCreator && !ownsAsBusiness) {
    throw new AuthError("You cannot manage this discovery.", "FORBIDDEN");
  }

  return discovery;
}

export async function createDiscovery(
  userId: string,
  raw: CreateDiscoveryInput | Record<string, unknown>,
): Promise<ServiceResult<DiscoveryWithRelations>> {
  try {
    const input = DiscoveryCreateSchema.parse(raw);
    await assertBusinessOwnership(userId, input.businessId);

    const discovery = await prisma.discovery.create({
      data: {
        creatorId: userId,
        businessId: input.businessId ?? null,
        type: input.type,
        title: input.title,
        description: input.description ?? null,
        categoryId: input.categoryId ?? null,
        locationId: input.locationId ?? null,
        placeId: input.placeId ?? null,
        whatsapp: input.whatsapp ?? null,
        price:
          input.price == null ? null : new Prisma.Decimal(input.price),
        currency: input.currency ?? "NGN",
        pricingType: input.pricingType ?? null,
        quoteEnabled: input.quoteEnabled ?? false,
        startingPrice:
          input.startingPrice == null
            ? null
            : new Prisma.Decimal(input.startingPrice),
        condition: input.condition ?? null,
        availability: input.availability ?? null,
        venue: input.venue ?? null,
        startsAt: input.startsAt ?? null,
        endsAt: input.endsAt ?? null,
        organizer: input.organizer ?? null,
        externalUrl: input.externalUrl ?? null,
        employmentType: input.employmentType ?? null,
        experienceLevel: input.experienceLevel ?? null,
        salaryMin:
          input.salaryMin == null ? null : new Prisma.Decimal(input.salaryMin),
        salaryMax:
          input.salaryMax == null ? null : new Prisma.Decimal(input.salaryMax),
        requirements: input.requirements ?? null,
        propertyType: input.propertyType ?? null,
        listingType: input.listingType ?? null,
        bedrooms: input.bedrooms ?? null,
        bathrooms: input.bathrooms ?? null,
        features: input.features ?? null,
        visibility: input.visibility,
        status: input.status,
        expiresAt: input.expiresAt ?? null,
        scheduledAt: input.scheduledAt ?? null,
        ...(input.media.length > 0
          ? {
              media: {
                create: input.media.map((item, index) => ({
                  url: item.url,
                  thumbnailUrl: item.thumbnailUrl ?? null,
                  type: item.type,
                  width: item.width ?? null,
                  height: item.height ?? null,
                  sizeBytes: item.sizeBytes ?? null,
                  mimeType: item.mimeType ?? null,
                  sortOrder: item.sortOrder ?? index,
                })),
              },
            }
          : {}),
        ...(input.type === "SERVICE" &&
        input.quoteEnabled &&
        (input.quoteFormQuestions?.length ?? 0) > 0
          ? {
              quoteQuestions: {
                create: input.quoteFormQuestions!.map((q, index) => ({
                  questionKey: q.key,
                  questionLabel: q.label,
                  inputType: q.inputType,
                  options: q.options?.length
                    ? (q.options as Prisma.InputJsonValue)
                    : undefined,
                  placeholder: q.placeholder ?? null,
                  required: q.required,
                  sortOrder: index,
                  active: true,
                  categorySlug: null,
                })),
              },
            }
          : {}),
      },
      include: discoveryInclude,
    });

    if (discovery.businessId && discovery.status === "PUBLISHED") {
      const { notifyFollowersOfDiscovery } = await import(
        "@/features/notifications/services"
      );
      void notifyFollowersOfDiscovery({ discoveryId: discovery.id });
    }

    // AI enrichment must not block create — queue in background.
    if (discovery.status === "PUBLISHED") {
      void import("@/features/ai/server")
        .then((ai) => ai.enqueueDiscoveryEnrichment(discovery.id))
        .catch(() => undefined);
    }

    return ok(discovery);
  } catch (error) {
    if (error instanceof AuthError) {
      return fail(error.message, error.code);
    }
    return fail(
      error instanceof Error ? error.message : "Failed to create discovery.",
      "DISCOVERY_CREATE_FAILED",
    );
  }
}

export async function getDiscovery(
  id: string,
  options?: { includePrivate?: boolean; viewerId?: string },
): Promise<ServiceResult<DiscoveryWithRelations>> {
  try {
    const discovery = await prisma.discovery.findFirst({
      where: { id, deletedAt: null },
      include: discoveryInclude,
    });

    if (!discovery) {
      return fail("Discovery not found.", "NOT_FOUND");
    }

    const isOwner =
      options?.viewerId != null &&
      (discovery.creatorId === options.viewerId ||
        discovery.business?.ownerId === options.viewerId);

    const isPublic =
      discovery.status === "PUBLISHED" && discovery.visibility === "PUBLIC";

    if (!isPublic && !isOwner && !options?.includePrivate) {
      return fail("Discovery not found.", "NOT_FOUND");
    }

    return ok(discovery);
  } catch (error) {
    return fail(
      error instanceof Error ? error.message : "Failed to load discovery.",
      "DISCOVERY_GET_FAILED",
    );
  }
}

export async function updateDiscovery(
  userId: string,
  id: string,
  raw: UpdateDiscoveryInput,
): Promise<ServiceResult<DiscoveryWithRelations>> {
  try {
    await assertDiscoveryAccess(userId, id);
    const input = DiscoveryUpdateSchema.parse(raw);
    await assertBusinessOwnership(userId, input.businessId);

    const discovery = await prisma.$transaction(async (tx) => {
      if (input.media) {
        await tx.media.deleteMany({ where: { discoveryId: id } });
        await tx.media.createMany({
          data: input.media.map((item, index) => ({
            discoveryId: id,
            url: item.url,
            thumbnailUrl: item.thumbnailUrl ?? null,
            type: item.type,
            width: item.width ?? null,
            height: item.height ?? null,
            sizeBytes: item.sizeBytes ?? null,
            mimeType: item.mimeType ?? null,
            sortOrder: item.sortOrder ?? index,
          })),
        });
      }

      return tx.discovery.update({
        where: { id },
        data: {
          ...(input.type != null ? { type: input.type } : {}),
          ...(input.title != null ? { title: input.title } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.categoryId !== undefined
            ? { categoryId: input.categoryId }
            : {}),
          ...(input.locationId !== undefined
            ? { locationId: input.locationId }
            : {}),
          ...(input.placeId !== undefined ? { placeId: input.placeId } : {}),
          ...(input.businessId !== undefined
            ? { businessId: input.businessId }
            : {}),
          ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp } : {}),
          ...(input.price !== undefined
            ? {
                price:
                  input.price == null
                    ? null
                    : new Prisma.Decimal(input.price),
              }
            : {}),
          ...(input.currency !== undefined ? { currency: input.currency } : {}),
          ...(input.pricingType !== undefined
            ? { pricingType: input.pricingType }
            : {}),
          ...(input.quoteEnabled !== undefined
            ? { quoteEnabled: input.quoteEnabled }
            : {}),
          ...(input.startingPrice !== undefined
            ? {
                startingPrice:
                  input.startingPrice == null
                    ? null
                    : new Prisma.Decimal(input.startingPrice),
              }
            : {}),
          ...(input.condition !== undefined
            ? { condition: input.condition }
            : {}),
          ...(input.availability !== undefined
            ? { availability: input.availability }
            : {}),
          ...(input.venue !== undefined ? { venue: input.venue } : {}),
          ...(input.startsAt !== undefined ? { startsAt: input.startsAt } : {}),
          ...(input.endsAt !== undefined ? { endsAt: input.endsAt } : {}),
          ...(input.organizer !== undefined
            ? { organizer: input.organizer }
            : {}),
          ...(input.externalUrl !== undefined
            ? { externalUrl: input.externalUrl }
            : {}),
          ...(input.employmentType !== undefined
            ? { employmentType: input.employmentType }
            : {}),
          ...(input.experienceLevel !== undefined
            ? { experienceLevel: input.experienceLevel }
            : {}),
          ...(input.salaryMin !== undefined
            ? {
                salaryMin:
                  input.salaryMin == null
                    ? null
                    : new Prisma.Decimal(input.salaryMin),
              }
            : {}),
          ...(input.salaryMax !== undefined
            ? {
                salaryMax:
                  input.salaryMax == null
                    ? null
                    : new Prisma.Decimal(input.salaryMax),
              }
            : {}),
          ...(input.requirements !== undefined
            ? { requirements: input.requirements }
            : {}),
          ...(input.propertyType !== undefined
            ? { propertyType: input.propertyType }
            : {}),
          ...(input.listingType !== undefined
            ? { listingType: input.listingType }
            : {}),
          ...(input.bedrooms !== undefined ? { bedrooms: input.bedrooms } : {}),
          ...(input.bathrooms !== undefined
            ? { bathrooms: input.bathrooms }
            : {}),
          ...(input.features !== undefined ? { features: input.features } : {}),
          ...(input.visibility != null ? { visibility: input.visibility } : {}),
          ...(input.status != null ? { status: input.status } : {}),
          ...(input.expiresAt !== undefined
            ? { expiresAt: input.expiresAt }
            : {}),
        },
        include: discoveryInclude,
      });
    });

    return ok(discovery);
  } catch (error) {
    if (error instanceof AuthError) {
      return fail(error.message, error.code);
    }
    return fail(
      error instanceof Error ? error.message : "Failed to update discovery.",
      "DISCOVERY_UPDATE_FAILED",
    );
  }
}

export async function deleteDiscovery(
  userId: string,
  id: string,
): Promise<ServiceResult<{ id: string }>> {
  try {
    await assertDiscoveryAccess(userId, id);

    await prisma.discovery.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
      },
    });

    return ok({ id });
  } catch (error) {
    if (error instanceof AuthError) {
      return fail(error.message, error.code);
    }
    return fail(
      error instanceof Error ? error.message : "Failed to delete discovery.",
      "DISCOVERY_DELETE_FAILED",
    );
  }
}

export async function listDiscoveriesForFeed(limit = 20) {
  return prisma.discovery.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    include: discoveryInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/**
 * Similar SERVICE discoveries for detail page carousel.
 * Ranking: same category → same location/place → business quality (verified, growthScore) → recency.
 */
export async function listSimilarServices(
  discovery: {
    id: string;
    categoryId?: string | null;
    locationId?: string | null;
    placeId?: string | null;
  },
  limit = 8,
) {
  const published = {
    deletedAt: null,
    status: "PUBLISHED" as const,
    visibility: "PUBLIC" as const,
    type: "SERVICE" as const,
    id: { not: discovery.id },
    OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
  };

  const affinity: Prisma.DiscoveryWhereInput[] = [];
  if (discovery.categoryId) {
    affinity.push({ categoryId: discovery.categoryId });
  }
  if (discovery.locationId) {
    affinity.push({ locationId: discovery.locationId });
  }
  if (discovery.placeId) {
    affinity.push({ placeId: discovery.placeId });
  }

  const candidates = await prisma.discovery.findMany({
    where: {
      ...published,
      ...(affinity.length > 0 ? { AND: [{ OR: affinity }] } : {}),
    },
    include: {
      media: { orderBy: { sortOrder: "asc" as const }, take: 1 },
      category: true,
      business: {
        select: {
          id: true,
          name: true,
          verified: true,
          growthScore: true,
          whatsapp: true,
          logoUrl: true,
        },
      },
      location: { select: { city: true, country: true } },
    },
    take: Math.max(limit * 3, 24),
    orderBy: { createdAt: "desc" },
  });

  const scored = candidates
    .map((item) => {
      let score = 0;
      if (
        discovery.categoryId &&
        item.categoryId === discovery.categoryId
      ) {
        score += 40;
      }
      if (discovery.placeId && item.placeId === discovery.placeId) {
        score += 20;
      }
      if (
        discovery.locationId &&
        item.locationId === discovery.locationId
      ) {
        score += 15;
      }
      if (item.business?.verified) score += 12;
      score += Math.min(item.business?.growthScore ?? 0, 20) * 0.4;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);

  // Fallback: recent published services if category/location yielded nothing
  if (scored.length === 0) {
    return prisma.discovery.findMany({
      where: published,
      include: {
        media: { orderBy: { sortOrder: "asc" as const }, take: 1 },
        category: true,
        business: {
          select: {
            id: true,
            name: true,
            verified: true,
            growthScore: true,
            whatsapp: true,
            logoUrl: true,
          },
        },
        location: { select: { city: true, country: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  return scored;
}

export async function recordInteraction(input: {
  userId: string;
  discoveryId: string;
  type:
    | "VIEW"
    | "PRODUCT_VIEW"
    | "EVENT_VIEW"
    | "JOB_VIEW"
    | "PROPERTY_VIEW"
    | "SAVE"
    | "SHARE"
    | "WHATSAPP_CONTACT"
    | "CLICK"
    | "FOLLOW";
}) {
  const row = await prisma.interaction.create({
    data: {
      userId: input.userId,
      discoveryId: input.discoveryId,
      type: input.type,
    },
  });

  if (input.type === "WHATSAPP_CONTACT") {
    const { notifyBusinessWhatsAppContact } = await import(
      "@/features/notifications/services"
    );
    void notifyBusinessWhatsAppContact({
      discoveryId: input.discoveryId,
      actorUserId: input.userId,
    });
  }

  return row;
}
