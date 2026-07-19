"use client";

import { useEffect, useRef } from "react";
import { FeedCard } from "@/features/discovery/components/discovery-card";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import {
  postFeedInteraction,
  trackAnalytics,
} from "@/features/feed/utils/analytics";
import type { RankedDiscovery } from "@/features/feed/types/feed";

type FeedItemProps = {
  discovery: RankedDiscovery;
  active: boolean;
  onNearEnd?: () => void;
};

export function FeedItem({ discovery, active, onNearEnd }: FeedItemProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const viewedRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          if (!viewedRef.current) {
            viewedRef.current = true;
            trackAnalytics({
              event: "discovery_viewed",
              discoveryId: discovery.id,
            });
            void postFeedInteraction(
              discovery.id,
              discovery.type === "EVENT"
                ? "EVENT_VIEW"
                : discovery.type === "PRODUCT" || discovery.type === "DEAL"
                  ? "PRODUCT_VIEW"
                  : discovery.type === "JOB"
                    ? "JOB_VIEW"
                    : discovery.type === "PROPERTY"
                      ? "PROPERTY_VIEW"
                      : "VIEW",
            );
          }
        }

        if (entry.isIntersecting && onNearEnd) {
          onNearEnd();
        }
      },
      { threshold: [0.6, 0.85] },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [discovery.id, onNearEnd]);

  async function handleWhatsApp() {
    trackAnalytics({ event: "whatsapp_clicked", discoveryId: discovery.id });
    await postFeedInteraction(discovery.id, "WHATSAPP_CONTACT");
  }

  return (
    <div
      ref={ref}
      className="h-full w-full shrink-0"
    >
      <FeedCard
        active={active}
        discovery={toDiscoveryCardData(discovery)}
        onSaveChange={(saved) => {
          if (saved) {
            trackAnalytics({
              event: "discovery_saved",
              discoveryId: discovery.id,
            });
            void postFeedInteraction(discovery.id, "SAVE");
          }
        }}
        onWhatsApp={() => void handleWhatsApp()}
        onClick={() => void postFeedInteraction(discovery.id, "CLICK")}
      />
    </div>
  );
}
