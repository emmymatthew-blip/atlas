import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { fail, ok, type ServiceResult } from "@/services";
import type {
  BusinessCreateInput,
  BusinessUpdateInput,
} from "@/features/business/schemas";
import type {
  BusinessPublicProfile,
  BusinessWithRelations,
} from "@/features/business/types";
import {
  buildTrustSignals,
  slugifyBusinessName,
} from "@/features/business/utils";
import { AuthError } from "@/lib/auth";

const businessInclude = {
  category: true,
  location: true,
  place: true,
} as const;

const profileInclude = {
  ...businessInclude,
  discoveries: {
    where: {
      deletedAt: null,
      status: "PUBLISHED" as const,
      visibility: "PUBLIC" as const,
    },
    include: {
      media: { orderBy: { sortOrder: "asc" as const } },
      category: true,
      location: true,
      place: true,
    },
    orderBy: { createdAt: "desc" as const },
    take: 8,
  },
};

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugifyBusinessName(base) || "business";
  let attempt = 0;
  while (attempt < 20) {
    const candidate = attempt === 0 ? slug : `${slug}-${attempt + 1}`;
    const existing = await prisma.business.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    attempt += 1;
  }
  return `${slug}-${Date.now().toString(36)}`;
}

export async function requireOwnedBusiness(ownerId: string, businessId: string) {
  const business = await prisma.business.findFirst({
    where: { id: businessId, ownerId, deletedAt: null },
    include: businessInclude,
  });
  if (!business) {
    throw new AuthError("You cannot manage this business.", "FORBIDDEN");
  }
  return business as BusinessWithRelations;
}

export async function createBusiness(
  ownerId: string,
  input: BusinessCreateInput,
): Promise<ServiceResult<BusinessWithRelations>> {
  const slug = await uniqueSlug(input.slug ?? input.name);

  const business = await prisma.$transaction(async (tx) => {
    const created = await tx.business.create({
      data: {
        ownerId,
        name: input.name,
        slug,
        description: input.description,
        categoryId: input.categoryId,
        locationId: input.locationId,
        placeId: input.placeId ?? null,
        phone: input.phone ?? null,
        whatsapp: input.whatsapp,
        website: input.website ?? null,
        logoUrl: input.logoUrl ?? null,
        coverUrl: input.coverUrl ?? null,
        specialties: input.specialties ?? [],
        openingHours:
          (input.openingHours as Prisma.InputJsonValue | null | undefined) ??
          undefined,
        publishedAt: input.publish ? new Date() : null,
        verificationStatus: "UNVERIFIED",
        verified: false,
      },
      include: businessInclude,
    });

    const secondaryIds = (input.secondaryCategoryIds ?? []).filter(
      (id) => id !== input.categoryId,
    );
    if (secondaryIds.length > 0) {
      await tx.businessSecondaryCategory.createMany({
        data: secondaryIds.map((categoryId) => ({
          businessId: created.id,
          categoryId,
        })),
        skipDuplicates: true,
      });
    }

    await tx.user.update({
      where: { id: ownerId },
      data: { role: "BUSINESS_OWNER" },
    });

    return created;
  });

  return ok(business as BusinessWithRelations);
}

export async function updateBusiness(
  ownerId: string,
  businessId: string,
  input: BusinessUpdateInput,
): Promise<ServiceResult<BusinessWithRelations>> {
  await requireOwnedBusiness(ownerId, businessId);

  const verificationStatus = input.verificationStatus;
  const verified =
    verificationStatus === "VERIFIED"
      ? true
      : verificationStatus
        ? false
        : undefined;

  const business = await prisma.business.update({
    where: { id: businessId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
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
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp } : {}),
      ...(input.website !== undefined ? { website: input.website } : {}),
      ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
      ...(input.coverUrl !== undefined ? { coverUrl: input.coverUrl } : {}),
      ...(input.openingHours !== undefined
        ? {
            openingHours:
              (input.openingHours as Prisma.InputJsonValue | null) ??
              Prisma.DbNull,
          }
        : {}),
      ...(verificationStatus
        ? { verificationStatus, verified: verified ?? false }
        : {}),
      ...(input.publish === true ? { publishedAt: new Date() } : {}),
      ...(input.publish === false ? { publishedAt: null } : {}),
    },
    include: businessInclude,
  });

  return ok(business as BusinessWithRelations);
}

export async function getBusinessByIdOrSlug(
  idOrSlug: string,
): Promise<ServiceResult<BusinessPublicProfile>> {
  const asUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      idOrSlug,
    );

  const business = await prisma.business.findFirst({
    where: {
      deletedAt: null,
      ...(asUuid ? { id: idOrSlug } : { slug: idOrSlug }),
    },
    include: profileInclude,
  });

  if (!business) {
    return fail("Business not found", "NOT_FOUND");
  }

  const [followerCount, discoveryCount, categoryGroups, featuredServices] =
    await Promise.all([
      prisma.follow.count({
        where: { targetType: "BUSINESS", targetId: business.id },
      }),
      prisma.discovery.count({
        where: {
          businessId: business.id,
          deletedAt: null,
          status: "PUBLISHED",
          visibility: "PUBLIC",
        },
      }),
      prisma.discovery.groupBy({
        by: ["categoryId"],
        where: {
          businessId: business.id,
          deletedAt: null,
          status: "PUBLISHED",
          visibility: "PUBLIC",
          categoryId: { not: null },
        },
      }),
      prisma.discovery.findMany({
        where: {
          businessId: business.id,
          deletedAt: null,
          status: "PUBLISHED",
          visibility: "PUBLIC",
          type: "SERVICE",
        },
        include: {
          media: { orderBy: { sortOrder: "asc" as const }, take: 1 },
          category: true,
        },
        orderBy: [{ quoteEnabled: "desc" }, { createdAt: "desc" }],
        take: 8,
      }),
    ]);

  const trust = buildTrustSignals(business);
  const yearsOnAtlas =
    trust.accountAgeDays >= 365
      ? Math.floor(trust.accountAgeDays / 365)
      : null;
  const monthsOnAtlas =
    yearsOnAtlas == null && trust.accountAgeDays >= 30
      ? Math.floor(trust.accountAgeDays / 30)
      : null;

  const categoryIds = new Set<string>();
  if (business.categoryId) categoryIds.add(business.categoryId);
  for (const row of categoryGroups) {
    if (row.categoryId) categoryIds.add(row.categoryId);
  }

  const embedded = business.discoveries ?? [];
  const last = embedded[embedded.length - 1];

  return ok({
    ...business,
    trust,
    stats: {
      discoveryCount,
      followerCount,
      categoryCount: categoryIds.size,
      yearsOnAtlas,
      monthsOnAtlas,
    },
    featuredServices,
    discoveriesHasMore: discoveryCount > embedded.length,
    discoveriesCursor: last?.createdAt
      ? new Date(last.createdAt).toISOString()
      : null,
  } as BusinessPublicProfile);
}

/**
 * Public paginated discoveries for a business profile feed.
 */
export async function listPublicBusinessDiscoveries(input: {
  businessId: string;
  cursor?: string | null;
  limit?: number;
}) {
  const limit = Math.min(Math.max(input.limit ?? 8, 1), 24);
  const cursorDate = input.cursor ? new Date(input.cursor) : null;

  const rows = await prisma.discovery.findMany({
    where: {
      businessId: input.businessId,
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      ...(cursorDate && !Number.isNaN(cursorDate.getTime())
        ? { createdAt: { lt: cursorDate } }
        : {}),
    },
    include: {
      media: { orderBy: { sortOrder: "asc" as const } },
      category: true,
      location: true,
      place: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
  });

  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = items.length
    ? new Date(items[items.length - 1]!.createdAt).toISOString()
    : null;

  return { items, hasMore, nextCursor };
}

/**
 * Similar businesses for profile carousel.
 * Ranking: category → place/location → verified + growthScore → recency.
 */
export async function listSimilarBusinesses(
  business: {
    id: string;
    categoryId?: string | null;
    locationId?: string | null;
    placeId?: string | null;
  },
  limit = 8,
) {
  const baseWhere = {
    deletedAt: null,
    id: { not: business.id },
    publishedAt: { not: null },
  } as const;

  const affinity: Prisma.BusinessWhereInput[] = [];
  if (business.categoryId) {
    affinity.push({ categoryId: business.categoryId });
  }
  if (business.locationId) {
    affinity.push({ locationId: business.locationId });
  }
  if (business.placeId) {
    affinity.push({ placeId: business.placeId });
  }

  const candidates = await prisma.business.findMany({
    where: {
      ...baseWhere,
      ...(affinity.length > 0 ? { OR: affinity } : {}),
    },
    include: businessInclude,
    take: Math.max(limit * 3, 24),
    orderBy: { createdAt: "desc" },
  });

  const scored = candidates
    .map((item) => {
      let score = 0;
      if (business.categoryId && item.categoryId === business.categoryId) {
        score += 40;
      }
      if (business.placeId && item.placeId === business.placeId) score += 20;
      if (business.locationId && item.locationId === business.locationId) {
        score += 15;
      }
      if (item.verified || item.verificationStatus === "VERIFIED") score += 12;
      score += Math.min(item.growthScore ?? 0, 20) * 0.4;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);

  if (scored.length === 0) {
    return prisma.business.findMany({
      where: baseWhere,
      include: businessInclude,
      orderBy: [{ verified: "desc" }, { growthScore: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
  }

  return scored;
}

export async function getOwnedBusinesses(ownerId: string) {
  return prisma.business.findMany({
    where: { ownerId, deletedAt: null },
    include: businessInclude,
    orderBy: { createdAt: "desc" },
  }) as Promise<BusinessWithRelations[]>;
}

export async function listBusinessDiscoveries(
  ownerId: string,
  businessId: string,
) {
  await requireOwnedBusiness(ownerId, businessId);
  return prisma.discovery.findMany({
    where: { businessId, deletedAt: null },
    include: {
      media: { orderBy: { sortOrder: "asc" } },
      category: true,
      location: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function searchBusinesses(query: string, limit = 8) {
  const q = query.trim();
  if (!q) {
    return prisma.business.findMany({
      where: { deletedAt: null, publishedAt: { not: null } },
      include: businessInclude,
      orderBy: [{ verified: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
  }

  return prisma.business.findMany({
    where: {
      deletedAt: null,
      publishedAt: { not: null },
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        {
          category: {
            is: {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { slug: { contains: q, mode: "insensitive" } },
              ],
            },
          },
        },
      ],
    },
    include: businessInclude,
    orderBy: [{ verified: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}
