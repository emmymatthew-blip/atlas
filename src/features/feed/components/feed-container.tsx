"use client";

import { useEffect, useRef, useState } from "react";
import type { RankedDiscovery } from "@/features/feed/types/feed";
import { FeedItem } from "@/features/feed/components/feed-item";
import { cn } from "@/lib/utils";

type FeedContainerProps = {
  items: RankedDiscovery[];
  onLoadMore?: () => void;
  /** Warm the next page before the user reaches the end */
  onPrefetch?: () => void;
  className?: string;
};

export function FeedContainer({
  items,
  onLoadMore,
  onPrefetch,
  className,
}: FeedContainerProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const resolvedActiveId =
    activeId && items.some((item) => item.id === activeId)
      ? activeId
      : (items[0]?.id ?? null);

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;

    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-feed-item-id]"),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target instanceof HTMLElement) {
          const id = visible.target.dataset.feedItemId;
          if (id) setActiveId(id);
        }
      },
      {
        root,
        threshold: [0.55, 0.75],
      },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div
      ref={scrollerRef}
      className={cn(
        "h-full w-full snap-y snap-mandatory overflow-y-auto overscroll-contain scroll-smooth",
        className,
      )}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          data-feed-item-id={item.id}
          className="h-full w-full snap-start snap-always"
        >
          <FeedItem
            discovery={item}
            active={resolvedActiveId === item.id}
            onNearEnd={
              index >= items.length - 3
                ? () => {
                    onPrefetch?.();
                    if (index >= items.length - 2) onLoadMore?.();
                  }
                : undefined
            }
          />
        </div>
      ))}
    </div>
  );
}
