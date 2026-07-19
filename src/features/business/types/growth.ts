import type {
  BusinessPlan,
  CampaignStatus,
  LeadType,
} from "@/generated/prisma/client";

export type GrowthDashboardSection =
  | "overview"
  | "customers"
  | "content"
  | "audience"
  | "growth"
  | "campaigns"
  | "calendar"
  | "settings";

export type DiscoveryPerformanceRow = {
  id: string;
  title: string;
  type: string;
  status: string;
  views: number;
  saves: number;
  shares: number;
  contacts: number;
  score: number;
};

export type AudienceInsight = {
  topLocations: Array<{ label: string; count: number }>;
  topCategories: Array<{ label: string; count: number }>;
  peakHours: Array<{ hour: number; count: number }>;
  summary: string;
};

export type GrowthScoreBreakdown = {
  profileCompleteness: number;
  contentQuality: number;
  customerEngagement: number;
  responseActivity: number;
  verification: number;
  total: number;
};

export type BusinessGrowthInsights = {
  overview: {
    profileViews: number;
    discoveryViews: number;
    saves: number;
    shares: number;
    whatsappClicks: number;
    websiteClicks: number;
    phoneClicks: number;
    leads: number;
    discoveryCount: number;
    periodDays: number;
    growthScore: number;
    plan: BusinessPlan;
  };
  trends: Array<{ day: string; views: number; contacts: number }>;
  topDiscoveries: DiscoveryPerformanceRow[];
  audience: AudienceInsight;
  growth: GrowthScoreBreakdown;
  recommendations: string[];
};

export type CampaignInput = {
  discoveryId: string;
  name: string;
  audience?: Record<string, unknown> | null;
  locationId?: string | null;
  locationHint?: string | null;
  startsAt: Date | string;
  endsAt: Date | string;
  status?: CampaignStatus;
};

export type LeadInput = {
  businessId: string;
  discoveryId?: string | null;
  userId?: string | null;
  type: LeadType;
  metadata?: Record<string, unknown>;
};

export type CalendarItem = {
  id: string;
  kind: "discovery" | "campaign";
  title: string;
  status: string;
  at: string;
  discoveryId?: string;
  campaignId?: string;
};
