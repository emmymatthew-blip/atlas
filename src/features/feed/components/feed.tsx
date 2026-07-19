"use client";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/common";
import { useFeed } from "@/features/feed/hooks/use-feed";
import { FeedContainer } from "@/features/feed/components/feed-container";
import { FeedSkeleton } from "@/features/feed/components/feed-skeleton";
import { FeedEmptyState } from "@/features/feed/components/feed-empty-state";

export function Feed() {
  const {
    items,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    prefetchNext,
    retry,
    offline,
    fromCache,
  } = useFeed();

  if (loading && items.length === 0) {
    return (
      <div className="h-full w-full">
        <FeedSkeleton />
      </div>
    );
  }

  if (error && items.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-background p-4">
        <ErrorState
          title="Unable to load discoveries"
          message={error}
          onRetry={retry}
        />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="h-full w-full bg-background">
        <FeedEmptyState />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-background">
      {offline || fromCache ? (
        <div className="absolute inset-x-0 top-3 z-20 flex justify-center px-4">
          <span className="rounded-full border border-border/60 bg-surface/90 px-3 py-1.5 text-[11px] font-medium text-foreground shadow-soft backdrop-blur-md">
            {offline
              ? "Offline — showing cached discoveries"
              : "Updating discoveries…"}
          </span>
        </div>
      ) : null}
      <FeedContainer
        items={items}
        onLoadMore={loadMore}
        onPrefetch={prefetchNext}
      />
      {loadingMore ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 flex justify-center">
          <span className="rounded-full border border-border/50 bg-surface/90 px-3 py-1.5 text-[11px] text-muted-foreground shadow-soft backdrop-blur-md">
            Loading more…
          </span>
        </div>
      ) : null}
      {error ? (
        <div className="absolute inset-x-0 top-14 z-20 flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-full bg-destructive px-3 py-1.5 text-[11px] text-white shadow-soft">
            <span>{error}</span>
            <Button type="button" size="xs" variant="secondary" onClick={retry}>
              Retry
            </Button>
          </div>
        </div>
      ) : null}
      {!hasMore && items.length > 0 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-center">
          <span className="rounded-full border border-border/50 bg-surface/85 px-3 py-1.5 text-[11px] text-muted-foreground backdrop-blur-md">
            You&apos;re caught up
          </span>
        </div>
      ) : null}
    </div>
  );
}
