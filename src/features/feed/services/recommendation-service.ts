/**
 * Future recommendation interface.
 * Milestone 5 uses rules-based ranking only — no ML yet.
 */

import type { FeedViewerContext } from "@/features/feed/types/feed";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export type RecommendationInput = {
  context: FeedViewerContext;
  candidates: DiscoveryWithRelations[];
};

export type RecommendationResult = {
  orderedIds: string[];
  strategy: "rules" | "ml" | "hybrid";
};

export interface RecommendationService {
  recommend(input: RecommendationInput): Promise<RecommendationResult>;
}

/** Placeholder implementation for future ML recommendations. */
export class RulesRecommendationService implements RecommendationService {
  async recommend(input: RecommendationInput): Promise<RecommendationResult> {
    return {
      orderedIds: input.candidates.map((item) => item.id),
      strategy: "rules",
    };
  }
}
