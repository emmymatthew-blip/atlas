import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export type SearchFilters = {
  q?: string | null;
  categoryId?: string | null;
  location?: string | null;
  type?: string | null;
  cursor?: string | null;
  limit?: number;
  lat?: number | null;
  lng?: number | null;
  nearMe?: boolean;
  userId?: string | null;
  /** Job filters */
  employmentType?: string | null;
  /** Property filters */
  propertyType?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  bedrooms?: number | null;
};

export type ScoredSearchResult = DiscoveryWithRelations & {
  score: number;
  distanceKm?: number | null;
  scoreBreakdown: {
    text: number;
    category: number;
    location: number;
    freshness: number;
    trust: number;
    nearby: number;
    semantic: number;
  };
};

export type SearchPage = {
  results: ScoredSearchResult[];
  nextCursor: string | null;
  hasMore: boolean;
  query: string;
  suggestions: {
    categories: Array<{ id: string; name: string; slug: string }>;
    nearby: DiscoveryWithRelations[];
    popular: DiscoveryWithRelations[];
  };
};

export type SearchAnalyticsEvent =
  | "search_started"
  | "search_completed"
  | "search_no_results"
  | "result_clicked";
