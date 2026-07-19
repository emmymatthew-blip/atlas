"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import type { BusinessPublicProfile } from "@/features/business/types";
import { cn } from "@/lib/utils";

const LoadingCard = () => (
  <div
    className="h-[min(28rem,70dvh)] animate-pulse rounded-2xl bg-muted/50 ring-1 ring-border/40"
    aria-hidden
  />
);

type FeedDiscovery = NonNullable<BusinessPublicProfile["discoveries"]>[number];

type BusinessDiscoveryFeedProps = {
  business: BusinessPublicProfile;
  /** Future: pin selected discovery IDs to the top */
  pinnedIds?: string[];
  className?: string;
};

function sortWithPins(items: FeedDiscovery[], pinnedIds: string[]) {
  if (pinnedIds.length === 0) return items;
  const pinSet = new Set(pinnedIds);
  const pinned = items.filter((d) => pinSet.has(d.id));
  const rest = items.filter((d) => !pinSet.has(d.id));
  return [...pinned, ...rest];
}

function mapCard(
  discovery: FeedDiscovery,
  business: BusinessPublicProfile,
) {
  return toDiscoveryCardData({
    ...discovery,
    business: {
      id: business.id,
      name: business.name,
      slug: business.slug,
      whatsapp: business.whatsapp,
      verified: business.verified,
      logoUrl: business.logoUrl,
    },
    category: discovery.category
      ? {
          name: discovery.category.name,
          slug: discovery.category.slug,
        }
      : null,
    location: discovery.location
      ? {
          city: discovery.location.city,
          country: discovery.location.country,
        }
      : business.location
        ? {
            city: business.location.city,
            country: business.location.country,
          }
        : null,
    place: discovery.place
      ? { name: discovery.place.name }
      : business.place
        ? { name: business.place.name }
        : null,
  });
}

export function BusinessDiscoveryFeed({
  business,
  pinnedIds = [],
  className,
}: BusinessDiscoveryFeedProps) {
  const initial = business.discoveries ?? [];
  const [items, setItems] = useState<FeedDiscovery[]>(initial);
  const [cursor, setCursor] = useState<string | null>(
    business.discoveriesCursor,
  );
  const [hasMore, setHasMore] = useState(business.discoveriesHasMore);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading || !cursor) return;
    setLoading(true);
    setFailed(false);
    try {
      const qs = new URLSearchParams({
        scope: "public",
        cursor,
        limit: "8",
      });
      const res = await fetch(
        `/api/v1/businesses/${business.id}/discoveries?${qs}`,
      );
      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setFailed(true);
        return;
      }
      const nextItems = (payload.data.items ?? []) as FeedDiscovery[];
      setItems((prev) => {
        const seen = new Set(prev.map((d) => d.id));
        return [...prev, ...nextItems.filter((d) => !seen.has(d.id))];
      });
      setHasMore(Boolean(payload.data.hasMore));
      setCursor(payload.data.nextCursor ?? null);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [business.id, cursor, hasMore, loading]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void loadMore();
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const ordered = sortWithPins(items, pinnedIds);

  return (
    <section
      className={cn("space-y-4", className)}
      aria-labelledby="business-discoveries-heading"
    >
      <div className="flex items-end justify-between gap-3">
        <h2
          id="business-discoveries-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Discoveries
        </h2>
        {business.stats.discoveryCount > 0 ? (
          <p className="text-sm text-muted-foreground tabular-nums">
            {business.stats.discoveryCount}
          </p>
        ) : null}
      </div>

      {ordered.length > 0 ? (
        <div className="grid gap-5">
          {ordered.map((discovery) => (
            <DiscoveryCardFrame
              key={discovery.id}
              size="list"
              discovery={mapCard(discovery, business)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/60 bg-surface/40 px-6 py-12 text-center">
          <p className="font-display text-base font-semibold">
            Nothing published yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Check back soon for services, products, and updates from this
            business.
          </p>
        </div>
      )}

      <div ref={sentinelRef} className="h-4" aria-hidden />

      {loading ? (
        <div className="grid gap-5">
          <LoadingCard />
          <LoadingCard />
        </div>
      ) : null}

      {failed ? (
        <p className="text-center text-sm text-muted-foreground">
          Couldn’t load more.{" "}
          <button
            type="button"
            className="font-medium text-primary underline-offset-2 hover:underline"
            onClick={() => void loadMore()}
          >
            Retry
          </button>
        </p>
      ) : null}
    </section>
  );
}
