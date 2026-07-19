import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export type HighValueTrustSignals = {
  verifiedCompany: boolean;
  accountHistoryDays: number | null;
  contentQuality: number;
  signals: string[];
};

/**
 * Trust foundations for high-value categories (jobs / properties).
 * Used for UI badges and ranking boosts — not a full KYC system.
 */
export function evaluateJobTrust(
  discovery: DiscoveryWithRelations,
): HighValueTrustSignals {
  const signals: string[] = [];
  const verifiedCompany = Boolean(discovery.business?.verified);
  if (verifiedCompany) signals.push("Verified company");

  const createdAt = discovery.creator?.createdAt;
  const accountHistoryDays =
    createdAt != null
      ? Math.floor(
          (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24),
        )
      : null;
  if (accountHistoryDays != null && accountHistoryDays >= 30) {
    signals.push("Established account");
  }

  let contentQuality = 0.2;
  const desc = discovery.description ?? "";
  if (desc.length >= 80) contentQuality += 0.25;
  if (desc.length >= 200) contentQuality += 0.15;
  if (discovery.requirements && discovery.requirements.length >= 20) {
    contentQuality += 0.2;
    signals.push("Detailed requirements");
  }
  if (discovery.media.length > 0) contentQuality += 0.1;
  if (discovery.whatsapp || discovery.business?.whatsapp) {
    contentQuality += 0.1;
    signals.push("Contact available");
  }
  contentQuality = Math.min(1, contentQuality);

  if (contentQuality >= 0.7) signals.push("Strong listing quality");

  return {
    verifiedCompany,
    accountHistoryDays,
    contentQuality,
    signals,
  };
}
