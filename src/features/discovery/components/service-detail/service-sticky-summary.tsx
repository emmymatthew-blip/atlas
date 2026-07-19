"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RequestQuoteButton } from "@/features/quotes/components";
import { cn } from "@/lib/utils";

type ServiceStickySummaryProps = {
  heroSelector?: string;
  providerName: string;
  providerAvatarUrl: string | null;
  serviceTitle: string;
  discoveryId: string;
  businessId?: string | null;
  categoryId?: string | null;
  categorySlug?: string | null;
  quoteReady: boolean;
  onQuoteClick?: () => void;
};

/**
 * Compact sticky summary after hero scrolls away — desktop + mobile boost.
 */
export function ServiceStickySummary({
  heroSelector = "#service-media-hero",
  providerName,
  providerAvatarUrl,
  serviceTitle,
  discoveryId,
  businessId,
  categoryId,
  categorySlug,
  quoteReady,
  onQuoteClick,
}: ServiceStickySummaryProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(heroSelector);
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(!entry.isIntersecting);
      },
      { rootMargin: "-48px 0px 0px 0px", threshold: 0 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroSelector]);

  if (!quoteReady) return null;

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b border-border/40 bg-background/90 backdrop-blur-xl transition-transform duration-300",
        visible ? "translate-y-0" : "-translate-y-full pointer-events-none",
      )}
      aria-hidden={!visible}
    >
      <div className="mx-auto flex w-full max-w-lg items-center gap-3 px-4 py-2.5">
        <Avatar className="size-9 border border-border/50">
          {providerAvatarUrl ? (
            <AvatarImage src={providerAvatarUrl} alt="" />
          ) : null}
          <AvatarFallback className="text-xs font-semibold">
            {providerName.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{providerName}</p>
          <p className="truncate font-display text-sm font-semibold leading-tight">
            {serviceTitle}
          </p>
        </div>
        <div onClick={onQuoteClick}>
          <RequestQuoteButton
            discoveryId={discoveryId}
            businessId={businessId}
            categoryId={categoryId}
            categorySlug={categorySlug}
            serviceTitle={serviceTitle}
            size="sm"
            className="min-h-11 shrink-0 px-3"
          />
        </div>
      </div>
    </div>
  );
}
