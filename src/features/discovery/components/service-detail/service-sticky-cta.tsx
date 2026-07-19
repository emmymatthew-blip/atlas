"use client";

import { RequestQuoteButton } from "@/features/quotes/components";
import { SaveButton } from "@/features/interactions/components/save-button";
import { ShareButton } from "@/components/share/share-sheet";
import { cn } from "@/lib/utils";

type ServiceStickyCtaProps = {
  discoveryId: string;
  businessId?: string | null;
  categoryId?: string | null;
  categorySlug?: string | null;
  serviceTitle: string;
  sharePayload: { url: string; title: string; text?: string };
  quoteReady: boolean;
  onQuoteClick?: () => void;
  onSave?: () => void;
  onShare?: () => void;
  className?: string;
};

/**
 * Mobile sticky conversion bar — single primary CTA, Save/Share secondary.
 * Hidden on md+ where inline desktop CTA is shown.
 */
export function ServiceStickyCta({
  discoveryId,
  businessId,
  categoryId,
  categorySlug,
  serviceTitle,
  sharePayload,
  quoteReady,
  onQuoteClick,
  onSave,
  onShare,
  className,
}: ServiceStickyCtaProps) {
  if (!quoteReady) return null;

  return (
    <div
      className={cn(
        "fixed inset-x-0 z-30 border-t border-border/40 bg-background/92 backdrop-blur-xl md:hidden",
        "bottom-[calc(var(--chrome-height))]",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-lg flex-col gap-1.5 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div onClick={onQuoteClick} className="min-w-0 flex-1">
            <RequestQuoteButton
              discoveryId={discoveryId}
              businessId={businessId}
              categoryId={categoryId}
              categorySlug={categorySlug}
              serviceTitle={serviceTitle}
              className="min-h-12 w-full shadow-[0_0_28px_rgba(225,29,72,0.28)]"
            />
          </div>
          <div onClick={onSave}>
            <SaveButton
              targetType="DISCOVERY"
              targetId={discoveryId}
              size="icon"
              label={false}
              className="min-h-12 min-w-12"
            />
          </div>
          <div onClick={onShare}>
            <ShareButton
              discoveryId={discoveryId}
              iconOnly
              size="icon"
              className="min-h-12 min-w-12"
              payload={sharePayload}
            />
          </div>
        </div>
        <p className="text-center text-[11px] text-muted-foreground">
          No obligation · Receive a professional proposal
        </p>
      </div>
    </div>
  );
}
