import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export type FeedCursor = string;

export type FeedQuery = {
  cursor?: string | null;
  limit?: number;
  categoryId?: string | null;
  locationId?: string | null;
  userId?: string | null;
};

export type FeedViewerContext = {
  userId?: string | null;
  interests: string[];
  locationId?: string | null;
  city?: string | null;
  recentCategoryIds: string[];
  recentLocationIds: string[];
  followedCreatorIds: string[];
};

export type RankedDiscovery = DiscoveryWithRelations & {
  score: number;
  scoreBreakdown: {
    location: number;
    category: number;
    freshness: number;
    quality: number;
    engagement: number;
    aiRelevance: number;
    creatorTrust: number;
    promotion: number;
  };
};

export type FeedPage = {
  discoveries: RankedDiscovery[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type FeedAnalyticsEvent =
  | "feed_opened"
  | "discovery_viewed"
  | "discovery_saved"
  | "discovery_shared"
  | "whatsapp_clicked";
