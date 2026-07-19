"use client";

import { DiscoveryDetail as LegacyDiscoveryDetail } from "./discovery-detail-legacy";
import { ServiceDetail } from "./service-detail";
import type { SimilarServiceCard } from "./service-detail";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

type DiscoveryDetailProps = {
  discovery: DiscoveryWithRelations;
  similar?: SimilarServiceCard[];
};

/**
 * Routes SERVICE to Service Detail v2.
 * Community / fallback types (GUIDE, RECOMMENDATION, LIST, LOCAL_TIP,
 * BUSINESS, POST, …) use the shared premium discovery detail.
 * PRODUCT / DEAL / EVENT / JOB / PROPERTY redirect to typed routes.
 */
export function DiscoveryDetail({
  discovery,
  similar = [],
}: DiscoveryDetailProps) {
  if (discovery.type === "SERVICE") {
    return <ServiceDetail discovery={discovery} similar={similar} />;
  }
  return <LegacyDiscoveryDetail discovery={discovery} />;
}
