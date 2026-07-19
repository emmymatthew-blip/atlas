import type {
  Business,
  BusinessEvent,
  Category,
  Discovery,
  Location,
  Media,
  Place,
  VerificationStatus,
} from "@/generated/prisma/client";

export type BusinessWithRelations = Business & {
  category: Category | null;
  location: Location | null;
  place: Place | null;
  discoveries?: Array<
    Discovery & {
      media: Media[];
      category?: Category | null;
      location?: Location | null;
      place?: Place | null;
    }
  >;
};

export type BusinessPublicProfile = BusinessWithRelations & {
  trust: {
    verified: boolean;
    verificationStatus: VerificationStatus;
    completenessScore: number;
    accountAgeDays: number;
  };
  stats: {
    discoveryCount: number;
    followerCount: number;
    categoryCount: number;
    yearsOnAtlas: number | null;
    monthsOnAtlas: number | null;
  };
  /** Curated SERVICE discoveries for Featured Services strip */
  featuredServices?: Array<
    Discovery & {
      media: Media[];
      category?: Category | null;
    }
  >;
  /** True when more published discoveries exist beyond the embedded page. */
  discoveriesHasMore: boolean;
  /** Cursor = createdAt ISO of last embedded discovery (for pagination). */
  discoveriesCursor: string | null;
};

export type BusinessAnalytics = {
  profileViews: number;
  discoveryViews: number;
  saves: number;
  shares: number;
  whatsappClicks: number;
  discoveryCount: number;
  periodDays: number;
};

export type DashboardSection =
  | "overview"
  | "customers"
  | "quotes"
  | "content"
  | "audience"
  | "growth"
  | "campaigns"
  | "calendar"
  | "analytics"
  | "settings";

export type { BusinessEvent };

export type {
  BusinessGrowthInsights,
  GrowthDashboardSection,
  DiscoveryPerformanceRow,
  AudienceInsight,
  GrowthScoreBreakdown,
  CalendarItem,
} from "./growth";

