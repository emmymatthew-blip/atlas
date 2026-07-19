import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import type { ScoredSearchResult } from "@/features/search/types/search";

const DAY_MS = 1000 * 60 * 60 * 24;

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function freshnessScore(createdAt: Date) {
  const ageDays = (Date.now() - createdAt.getTime()) / DAY_MS;
  if (ageDays <= 2) return 1;
  if (ageDays <= 7) return 0.7;
  if (ageDays <= 21) return 0.4;
  return 0.15;
}

function trustScore(discovery: DiscoveryWithRelations) {
  let score = 0.35;
  if (discovery.business?.verified) score += 0.35;
  if (discovery.whatsapp || discovery.business?.whatsapp) score += 0.15;
  if (discovery.media.length > 0) score += 0.15;

  // High-value categories need stronger trust weight
  if (discovery.type === "JOB" || discovery.type === "PROPERTY") {
    const descLen = (discovery.description ?? "").length;
    if (descLen >= 80) score += 0.08;
    if (discovery.requirements || discovery.features) score += 0.05;
    if (discovery.business?.verified) score += 0.07;
    const createdAt = discovery.creator?.createdAt;
    if (createdAt) {
      const days =
        (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);
      if (days >= 30) score += 0.05;
    }
  }

  return clamp(score);
}

function textScore(discovery: DiscoveryWithRelations, query: string) {
  if (!query.trim()) return 0.35;
  const q = query.toLowerCase().trim();
  const title = discovery.title.toLowerCase();
  const description = (discovery.description ?? "").toLowerCase();
  const category = discovery.category?.name.toLowerCase() ?? "";
  const business = discovery.business?.name.toLowerCase() ?? "";
  const place = discovery.place?.name.toLowerCase() ?? "";

  if (title === q) return 1;
  if (title.startsWith(q)) return 0.95;
  if (title.includes(q)) return 0.85;
  if (business.includes(q)) return 0.75;
  if (category.includes(q)) return 0.7;
  if (place.includes(q)) return 0.65;
  if (description.includes(q)) return 0.55;

  // High-value keyword soft matches (e.g. "software jobs", "2 bedroom")
  if (
    (/\bjobs?\b|\bhiring\b|\bvacancy\b/.test(q) && discovery.type === "JOB") ||
    (/\bapartment\b|\bhouse\b|\boffice\b|\brent\b|\bbedroom\b|\bshort.?let\b/.test(
      q,
    ) &&
      discovery.type === "PROPERTY")
  ) {
    return 0.7;
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const tokenHits = tokens.filter(
    (token) =>
      title.includes(token) ||
      description.includes(token) ||
      category.includes(token) ||
      business.includes(token),
  ).length;
  if (tokenHits === 0) return 0.1;
  return clamp(0.25 + tokenHits / tokens.length);
}

function categoryScore(
  discovery: DiscoveryWithRelations,
  categoryId?: string | null,
) {
  if (!categoryId) return 0.25;
  return discovery.categoryId === categoryId ? 1 : 0.1;
}

function locationScore(
  discovery: DiscoveryWithRelations,
  locationToken?: string | null,
  locationId?: string | null,
) {
  if (locationId && discovery.locationId === locationId) return 1;
  if (!locationToken) return 0.3;

  const token = locationToken.toLowerCase();
  const city = discovery.location?.city.toLowerCase() ?? "";
  const country = discovery.location?.country.toLowerCase() ?? "";
  const place = discovery.place?.name.toLowerCase() ?? "";
  const district = discovery.location?.district?.toLowerCase() ?? "";

  if (city === token || place === token) return 1;
  if (city.includes(token) || place.includes(token) || district.includes(token)) {
    return 0.85;
  }
  if (country.includes(token)) return 0.45;
  return 0.15;
}

function nearbyScore(distanceKm?: number | null) {
  if (distanceKm == null) return 0.2;
  if (distanceKm <= 2) return 1;
  if (distanceKm <= 5) return 0.85;
  if (distanceKm <= 15) return 0.65;
  if (distanceKm <= 40) return 0.4;
  return 0.15;
}

/**
 * Hybrid score = keyword text + category + location + freshness + trust + nearby + semantic.
 *
 * Location is one ranking signal — never the sole determinant.
 * Weights keep distance / place match balanced with quality, freshness, and relevance.
 */
export function rankSearchResults(input: {
  discoveries: DiscoveryWithRelations[];
  query: string;
  categoryId?: string | null;
  locationToken?: string | null;
  locationId?: string | null;
  distances?: Map<string, number>;
  semanticScores?: Map<string, number>;
  expandedTerms?: string[];
}): ScoredSearchResult[] {
  return input.discoveries
    .map((discovery) => {
      const distanceKm = input.distances?.get(discovery.id) ?? null;
      const text = Math.max(
        textScore(discovery, input.query),
        ...(input.expandedTerms ?? []).map((term) =>
          textScore(discovery, term),
        ),
      );
      const category = categoryScore(discovery, input.categoryId);
      const location = locationScore(
        discovery,
        input.locationToken,
        input.locationId,
      );
      const freshness = freshnessScore(discovery.createdAt);
      const trust = trustScore(discovery);
      const nearby = nearbyScore(distanceKm);
      const semantic = input.semanticScores?.get(discovery.id) ?? 0.15;

      const score =
        text * 0.28 +
        semantic * 0.18 +
        category * 0.14 +
        location * 0.16 +
        freshness * 0.1 +
        trust * 0.08 +
        nearby * 0.06;

      return {
        ...discovery,
        score,
        distanceKm,
        scoreBreakdown: {
          text,
          category,
          location,
          freshness,
          trust,
          nearby,
          semantic,
        },
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
}
