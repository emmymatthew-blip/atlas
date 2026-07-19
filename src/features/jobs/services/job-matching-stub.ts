import type { JobMatchCandidate } from "@/features/jobs/types";

/**
 * Placeholder for future AI job matching.
 * Do not call from production ranking yet — Milestone 14 prep only.
 */
export async function suggestJobMatches(_input: {
  userId: string;
  limit?: number;
}): Promise<JobMatchCandidate[]> {
  return [];
}
