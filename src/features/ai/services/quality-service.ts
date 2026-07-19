import { clamp01 } from "@/features/ai/utils/vector";

/**
 * Content quality score from media + completeness + engagement.
 * Used as a ranking signal (not a hard filter).
 */
export function scoreDiscoveryQuality(input: {
  title: string;
  description?: string | null;
  mediaCount: number;
  hasCategory: boolean;
  hasLocation: boolean;
  hasWhatsApp: boolean;
  verifiedBusiness: boolean;
  engagementCount?: number;
}): number {
  let score = 0.2;
  if (input.title.trim().length >= 8) score += 0.1;
  if ((input.description?.length ?? 0) >= 40) score += 0.15;
  if ((input.description?.length ?? 0) >= 120) score += 0.05;
  if (input.mediaCount > 0) score += 0.2;
  if (input.mediaCount > 1) score += 0.1;
  if (input.hasCategory) score += 0.05;
  if (input.hasLocation) score += 0.05;
  if (input.hasWhatsApp) score += 0.05;
  if (input.verifiedBusiness) score += 0.1;
  if ((input.engagementCount ?? 0) > 5) score += 0.05;
  if ((input.engagementCount ?? 0) > 20) score += 0.05;
  return clamp01(score);
}
