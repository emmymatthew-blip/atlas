export type HubRole =
  | "Explorer"
  | "Creator"
  | "Business Owner"
  | "Creator + Business";

export type JourneyStepId =
  | "account_created"
  | "first_discovery"
  | "first_business"
  | "first_service"
  | "first_quote"
  | "views_100";

export type JourneyStep = {
  id: JourneyStepId;
  label: string;
  done: boolean;
  href?: string | null;
};

export type HubStatKey =
  | "discoveries"
  | "saved"
  | "collections"
  | "businesses"
  | "following"
  | "quotes"
  | "drafts"
  | "followers"
  | "reviews"
  | "sales";

export type HubStat = {
  key: HubStatKey;
  label: string;
  value: number;
  href: string;
};

export type HubAction = {
  id: string;
  title: string;
  description: string;
  href: string;
  tone?: "default" | "urgent";
};

export type HubSpace = {
  id: "creator" | "business" | "collections" | "activity";
  title: string;
  description: string;
  status: string;
  href: string;
};

export type HubActivityItem = {
  id: string;
  title: string;
  subtitle: string;
  createdAt: string;
  href: string;
};

export type HubDiscoveryPreview = {
  id: string;
  title: string;
  type: string;
  thumbnailUrl: string | null;
  href: string;
};

export type HubBusinessPreview = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  categoryName: string | null;
  verified: boolean;
  status: string;
};

export type HubCollectionPreview = {
  id: string;
  name: string;
  itemCount: number;
  coverUrl: string | null;
};

export type PersonalHubData = {
  identity: {
    displayName: string;
    email: string;
    avatarUrl: string | null;
    username: string | null;
    role: HubRole;
    joinedAt: string;
    profileCompletion: number;
    editHref: string;
  };
  journey: {
    percent: number;
    steps: JourneyStep[];
  };
  stats: HubStat[];
  actions: HubAction[];
  spaces: HubSpace[];
  recentActivity: HubActivityItem[];
  creator: {
    isCreator: boolean;
    username: string | null;
    discoveries: HubDiscoveryPreview[];
    draftCount: number;
  };
  businesses: HubBusinessPreview[];
  collections: HubCollectionPreview[];
  unreadAlerts: number;
};
