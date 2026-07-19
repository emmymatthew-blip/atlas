import type { PropertyRecommendation } from "@/features/properties/types";

/**
 * Placeholder for future AI property recommendations.
 * Milestone 14 prep only — not wired into feed ranking yet.
 */
export async function suggestPropertyRecommendations(_input: {
  userId: string;
  limit?: number;
}): Promise<PropertyRecommendation[]> {
  return [];
}
