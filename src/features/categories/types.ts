import type { DiscoveryType } from "@/generated/prisma/client";

export type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  parentId: string | null;
  discoveryTypes: DiscoveryType[];
  keywords: string[];
  isActive: boolean;
  isPopular: boolean;
  sortOrder: number;
};

export type CategoryTreeNode = CategoryRecord & {
  children: CategoryTreeNode[];
  depth: number;
  path: string[];
};

export type CategorySuggestion = CategoryRecord & {
  score: number;
  reason: string;
  pathLabels: string[];
};

export type ListCategoriesInput = {
  discoveryType?: DiscoveryType | string | null;
  parentId?: string | null;
  q?: string | null;
  popularOnly?: boolean;
  activeOnly?: boolean;
  flat?: boolean;
};
