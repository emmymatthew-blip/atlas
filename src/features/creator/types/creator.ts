import type { CreatorStatus, CreatorType } from "@/generated/prisma/client";

export type CreatorProfilePublic = {
  id: string;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  creatorBio: string | null;
  creatorType: CreatorType | null;
  creatorStatus: CreatorStatus;
  creatorCategories: string[];
  creatorLocations: string[];
  reputationScore: number;
  localExpert: boolean;
  location: {
    id: string;
    city: string;
    country: string;
  } | null;
  stats: {
    discoveries: number;
    collections: number;
    followers: number;
    views: number;
    saves: number;
  };
};

export type CreatorAnalytics = {
  discoveryViews: number;
  saves: number;
  shares: number;
  contacts: number;
  followers: number;
  publishedDiscoveries: number;
  reputationScore: number;
  localExpert: boolean;
  impactScore: number;
};

export type ActivateCreatorInput = {
  creatorType: CreatorType;
  creatorBio?: string | null;
  creatorCategories?: string[];
  creatorLocations?: string[];
  displayName?: string | null;
  username?: string | null;
};

export const CREATOR_TYPE_LABELS: Record<CreatorType, string> = {
  COMMUNITY_EXPLORER: "Community Explorer",
  LOCAL_EXPERT: "Local Expert",
  CONTENT_CREATOR: "Content Creator",
  BUSINESS_CREATOR: "Business Creator",
};

export const COMMUNITY_DISCOVERY_TYPES = [
  "GUIDE",
  "RECOMMENDATION",
  "LIST",
  "LOCAL_TIP",
  "POST",
] as const;

export type CommunityDiscoveryType = (typeof COMMUNITY_DISCOVERY_TYPES)[number];
