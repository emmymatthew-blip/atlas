import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export type PropertyTrustSignals = {
  verifiedAgent: boolean;
  accountHistoryDays: number | null;
  contentQuality: number;
  signals: string[];
};

export function evaluatePropertyTrust(
  discovery: DiscoveryWithRelations,
): PropertyTrustSignals {
  const signals: string[] = [];
  const verifiedAgent = Boolean(discovery.business?.verified);
  if (verifiedAgent) signals.push("Verified agent");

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
  if (desc.length >= 80) contentQuality += 0.2;
  if (discovery.media.length >= 1) contentQuality += 0.2;
  if (discovery.media.length >= 3) {
    contentQuality += 0.1;
    signals.push("Photo gallery");
  }
  if (discovery.features && discovery.features.length >= 10) {
    contentQuality += 0.15;
    signals.push("Feature details");
  }
  if (discovery.bedrooms != null || discovery.bathrooms != null) {
    contentQuality += 0.1;
  }
  if (discovery.whatsapp || discovery.business?.whatsapp) {
    contentQuality += 0.1;
    signals.push("Contact available");
  }
  contentQuality = Math.min(1, contentQuality);
  if (contentQuality >= 0.7) signals.push("Strong listing quality");

  return {
    verifiedAgent,
    accountHistoryDays,
    contentQuality,
    signals,
  };
}
