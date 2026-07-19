import { prisma } from "@/lib/prisma";
import { rankSearchResults } from "@/features/search/services/search-ranking-service";
import { findLocationByToken } from "@/features/location/services/location-service";
import {
  haversineKm,
  resolveDiscoveryPoint,
} from "@/features/location/utils/geo";
import type {
  SearchFilters,
  SearchPage,
} from "@/features/search/types/search";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import { encodeFeedCursor, decodeFeedCursor } from "@/features/feed/services";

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

async function searchIdsByFullText(query: string): Promise<string[] | null> {
  try {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT d.id
      FROM discoveries d
      WHERE d.deleted_at IS NULL
        AND d.status = 'PUBLISHED'
        AND d.visibility = 'PUBLIC'
        AND d.search_vector @@ plainto_tsquery('english', ${query})
      ORDER BY ts_rank(d.search_vector, plainto_tsquery('english', ${query})) DESC
      LIMIT 80
    `;
    return rows.map((row) => row.id);
  } catch {
    // search_vector may not exist until migration is applied
    return null;
  }
}

async function loadEligibleDiscoveries(filters: {
  ids?: string[] | null;
  categoryId?: string | null;
  type?: string | null;
  locationId?: string | null;
  query?: string | null;
  employmentType?: string | null;
  propertyType?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  bedrooms?: number | null;
}) {
  const query = filters.query?.trim();

  return prisma.discovery.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      visibility: "PUBLIC",
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      ...(filters.ids?.length ? { id: { in: filters.ids } } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.type
        ? {
            type: filters.type as
              | "PRODUCT"
              | "SERVICE"
              | "DEAL"
              | "EVENT"
              | "BUSINESS"
              | "POST"
              | "GUIDE"
              | "RECOMMENDATION"
              | "LIST"
              | "LOCAL_TIP"
              | "JOB"
              | "PROPERTY",
          }
        : {}),
      ...(filters.locationId ? { locationId: filters.locationId } : {}),
      ...(filters.employmentType
        ? {
            employmentType: filters.employmentType as
              | "FULL_TIME"
              | "PART_TIME"
              | "CONTRACT"
              | "INTERNSHIP"
              | "TEMPORARY",
          }
        : {}),
      ...(filters.propertyType
        ? {
            propertyType: filters.propertyType as
              | "APARTMENT"
              | "HOUSE"
              | "OFFICE"
              | "LAND"
              | "SHORT_LET",
          }
        : {}),
      ...(filters.minPrice != null
        ? { price: { gte: filters.minPrice } }
        : {}),
      ...(filters.maxPrice != null
        ? { price: { lte: filters.maxPrice } }
        : {}),
      ...(filters.bedrooms != null ? { bedrooms: { gte: filters.bedrooms } } : {}),
      ...(!filters.ids?.length && query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" as const } },
              { description: { contains: query, mode: "insensitive" as const } },
              {
                organizer: { contains: query, mode: "insensitive" as const },
              },
              {
                requirements: {
                  contains: query,
                  mode: "insensitive" as const,
                },
              },
              {
                features: { contains: query, mode: "insensitive" as const },
              },
              {
                category: {
                  is: {
                    OR: [
                      { name: { contains: query, mode: "insensitive" as const } },
                      { slug: { contains: query, mode: "insensitive" as const } },
                    ],
                  },
                },
              },
              {
                business: {
                  is: {
                    name: { contains: query, mode: "insensitive" as const },
                  },
                },
              },
              {
                place: {
                  is: {
                    name: { contains: query, mode: "insensitive" as const },
                  },
                },
              },
            ],
          }
        : {}),
    },
    include: discoveryInclude,
    orderBy: [{ createdAt: "desc" }],
    take: 100,
  }) as Promise<DiscoveryWithRelations[]>;
}

async function loadSuggestions(locationId?: string | null) {
  const [categories, nearby, popular] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" }, take: 8 }),
    prisma.discovery.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        visibility: "PUBLIC",
        ...(locationId ? { locationId } : {}),
      },
      include: discoveryInclude,
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.discovery.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        visibility: "PUBLIC",
      },
      include: discoveryInclude,
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return {
    categories,
    nearby: nearby as DiscoveryWithRelations[],
    popular: popular as DiscoveryWithRelations[],
  };
}

/**
 * Discovery-first search with Postgres FTS (when available) + ranked scoring.
 * Architecture leaves room for Meilisearch/OpenSearch later.
 */
export async function searchDiscoveries(
  filters: SearchFilters,
): Promise<SearchPage> {
  const limit = Math.min(Math.max(filters.limit ?? 12, 1), 30);
  const query = filters.q?.trim() ?? "";
  const cursorId = decodeFeedCursor(filters.cursor);

  // Infer high-value type from natural phrases when filter unset
  let inferredType = filters.type ?? null;
  if (!inferredType && query) {
    const lower = query.toLowerCase();
    if (/\bjobs?\b|\bhiring\b|\bvacancy\b|\bdeveloper needed\b/.test(lower)) {
      inferredType = "JOB";
    } else if (
      /\bapartment\b|\bbedroom\b|\boffice space\b|\bshort.?let\b|\bfor rent\b|\bfor sale\b/.test(
        lower,
      )
    ) {
      inferredType = "PROPERTY";
    }
  }

  const matchedLocation = filters.location
    ? await findLocationByToken(filters.location)
    : null;

  const ftsIds =
    query.length > 0 ? await searchIdsByFullText(query) : null;

  let semanticIds: string[] = [];
  let semanticScores = new Map<string, number>();
  let expandedTerms: string[] = [];

  if (query.length > 0) {
    try {
      const { expandSearchWithSemantics } = await import("@/features/ai/server");
      const semantic = await expandSearchWithSemantics({
        query,
        userId: filters.userId,
      });
      semanticIds = semantic.ids;
      semanticScores = semantic.semanticScores;
      expandedTerms = semantic.understanding.expandedTerms;
    } catch {
      // Keyword search continues if AI fails.
    }
  }

  const mergedIds =
    ftsIds || semanticIds.length
      ? Array.from(new Set([...(ftsIds ?? []), ...semanticIds]))
      : null;

  const candidates = await loadEligibleDiscoveries({
    ids: mergedIds,
    categoryId: filters.categoryId,
    type: inferredType,
    locationId: matchedLocation?.id ?? null,
    query: mergedIds ? null : query || null,
    employmentType: filters.employmentType,
    propertyType: filters.propertyType,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    bedrooms: filters.bedrooms,
  });

  // Location improves ranking but does not hard-limit when query exists.
  // Soft bias via scoring; only hard-filter when location alone is provided.
  const scoped =
    !query && matchedLocation
      ? candidates.filter(
          (item) =>
            item.locationId === matchedLocation.id ||
            item.location?.city.toLowerCase() ===
              matchedLocation.city.toLowerCase(),
        )
      : candidates;

  const distances = new Map<string, number>();
  if (filters.nearMe && filters.lat != null && filters.lng != null) {
    for (const item of scoped) {
      const point = resolveDiscoveryPoint(item);
      if (!point) continue;
      distances.set(
        item.id,
        haversineKm(filters.lat, filters.lng, point.latitude, point.longitude),
      );
    }
  }

  let ranked = rankSearchResults({
    discoveries: scoped,
    query,
    categoryId: filters.categoryId,
    locationToken: matchedLocation?.city ?? filters.location,
    locationId: matchedLocation?.id,
    distances,
    semanticScores,
    expandedTerms,
  });

  if (filters.nearMe && distances.size > 0) {
    ranked = [...ranked].sort((a, b) => {
      const da = a.distanceKm ?? Number.POSITIVE_INFINITY;
      const db = b.distanceKm ?? Number.POSITIVE_INFINITY;
      if (da !== db) return da - db;
      return b.score - a.score;
    });
  }

  let startIndex = 0;
  if (cursorId) {
    const idx = ranked.findIndex((item) => item.id === cursorId);
    startIndex = idx >= 0 ? idx + 1 : 0;
  }

  const pageItems = ranked.slice(startIndex, startIndex + limit);
  const last = pageItems[pageItems.length - 1];
  const hasMore = startIndex + limit < ranked.length;
  const suggestions = await loadSuggestions(matchedLocation?.id ?? null);

  return {
    results: pageItems,
    nextCursor: hasMore && last ? encodeFeedCursor(last.id) : null,
    hasMore,
    query,
    suggestions,
  };
}

export async function saveSearchHistory(userId: string, query: string) {
  const normalized = query.trim();
  if (normalized.length < 2) return null;

  return prisma.searchHistory.create({
    data: {
      userId,
      query: normalized.slice(0, 120),
    },
  });
}

export async function getRecentSearches(userId: string, limit = 8) {
  const rows = await prisma.searchHistory.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit * 3,
  });

  const seen = new Set<string>();
  const unique: Array<{ id: string; query: string; createdAt: Date }> = [];
  for (const row of rows) {
    const key = row.query.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(row);
    if (unique.length >= limit) break;
  }
  return unique;
}

export async function getPopularSearches() {
  return [
    "restaurants",
    "deals",
    "events",
    "services",
    "fashion",
    "technology",
  ];
}
