"use client";

import { Globe } from "lucide-react";
import { WhatsAppCta } from "@/components/cta/whatsapp-cta";
import { FollowButton } from "@/features/interactions/components/follow-button";
import { SaveButton } from "@/features/interactions/components/save-button";
import { ShareButton } from "@/components/share/share-sheet";
import { cn } from "@/lib/utils";

type BusinessQuickActionsProps = {
  businessId: string;
  whatsappUrl: string | null;
  phoneUrl?: string | null;
  website: string | null;
  sharePayload: { url: string; title: string; text?: string };
  onWhatsApp?: () => void;
  onWebsite?: () => void;
  className?: string;
};

/**
 * Clear action hierarchy: Contact primary, Follow/Save/Website/Share secondary.
 */
export function BusinessQuickActions({
  businessId,
  whatsappUrl,
  phoneUrl,
  website,
  sharePayload,
  onWhatsApp,
  onWebsite,
  className,
}: BusinessQuickActionsProps) {
  const primaryHref = whatsappUrl ?? phoneUrl;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-label="Business actions"
    >
      {primaryHref ? (
        whatsappUrl ? (
          <WhatsAppCta
            href={whatsappUrl}
            label="Contact on WhatsApp"
            variant="inline"
            onClick={onWhatsApp}
            className="hidden min-h-12 text-base shadow-[0_0_28px_rgba(225,29,72,0.28)] md:inline-flex"
          />
        ) : (
          <a
            href={phoneUrl!}
            onClick={onWhatsApp}
            className="hidden min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_0_28px_rgba(225,29,72,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-primary/50 md:inline-flex"
          >
            Contact business
          </a>
        )
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <FollowButton
          targetType="BUSINESS"
          targetId={businessId}
          showCount={false}
          className="min-h-11 [&_button]:min-h-11 [&_button]:px-4"
        />
        <SaveButton
          targetType="BUSINESS"
          targetId={businessId}
          className="min-h-11"
        />
        {website ? (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onWebsite}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-surface px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <Globe className="size-4" aria-hidden />
            Website
          </a>
        ) : null}
        <ShareButton className="min-h-11" payload={sharePayload} />
      </div>
    </section>
  );
}
