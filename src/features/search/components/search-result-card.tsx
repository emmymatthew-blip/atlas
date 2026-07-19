"use client";

import Link from "next/link";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { trackSearchAnalytics } from "@/features/search/utils/analytics";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ScoredSearchResult } from "@/features/search/types/search";

type SearchResultCardProps = {
  discovery: ScoredSearchResult;
};

export function SearchResultCard({ discovery }: SearchResultCardProps) {
  const cardData = toDiscoveryCardData(discovery);
  const eventHref =
    discovery.type === "EVENT"
      ? discoveryDetailHref({ id: discovery.id, type: discovery.type })
      : null;

  return (
    <div className="space-y-2">
      <DiscoveryCardFrame
        size="list"
        discovery={{
          ...cardData,
          description: cardData.description
            ? cardData.description.slice(0, 110)
            : null,
        }}
        onClick={() =>
          trackSearchAnalytics({
            event: "result_clicked",
            discoveryId: discovery.id,
            query: discovery.title,
          })
        }
      >
        {discovery.distanceKm != null ? (
          <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            {discovery.distanceKm < 1
              ? `${Math.round(discovery.distanceKm * 1000)} m`
              : `${discovery.distanceKm.toFixed(1)} km`}
          </span>
        ) : null}
      </DiscoveryCardFrame>

      {eventHref ? (
        <Link
          href={eventHref}
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "min-h-11 w-full",
          )}
          onClick={() =>
            trackSearchAnalytics({
              event: "result_clicked",
              discoveryId: discovery.id,
            })
          }
        >
          View Event
        </Link>
      ) : null}
    </div>
  );
}
