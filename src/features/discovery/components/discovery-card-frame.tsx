"use client";

import { cn } from "@/lib/utils";
import {
  DiscoveryCard,
  type DiscoveryCardVariant,
} from "@/features/discovery/components/discovery-card";
import type { DiscoveryCardData } from "@/features/discovery/types/discovery";

export type DiscoveryCardFrameSize = "list" | "preview" | "rail" | "rail-sm";

const SIZE_CLASS: Record<DiscoveryCardFrameSize, string> = {
  /** Full-width stacked lists (search, creator, collections, business feed) */
  list: "h-[min(28rem,70dvh)] w-full",
  /** Create-wizard live preview */
  preview: "h-[min(28rem,70dvh)] w-full",
  /** Horizontal carousel (featured services) */
  rail: "h-[22rem] w-[15.5rem] shrink-0",
  /** Compact horizontal rail (similar / hub thumbs) */
  "rail-sm": "h-[16.5rem] w-[11.5rem] shrink-0",
};

type DiscoveryCardFrameProps = {
  discovery: DiscoveryCardData;
  size?: DiscoveryCardFrameSize;
  variant?: Extract<DiscoveryCardVariant, "feed" | "compact" | "detail">;
  className?: string;
  active?: boolean;
  onSaveChange?: (saved: boolean) => void;
  onShare?: () => void;
  onWhatsApp?: () => void;
  onClick?: () => void;
  children?: React.ReactNode;
};

/**
 * Premium listing card shell — immersive feed card with correct height
 * outside the snap feed viewport.
 */
export function DiscoveryCardFrame({
  discovery,
  size = "list",
  variant = "feed",
  className,
  active,
  onSaveChange,
  onShare,
  onWhatsApp,
  onClick,
  children,
}: DiscoveryCardFrameProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-background shadow-soft ring-1 ring-border/40",
        SIZE_CLASS[size],
        className,
      )}
    >
      <DiscoveryCard
        discovery={discovery}
        variant={variant}
        active={active}
        onSaveChange={onSaveChange}
        onShare={onShare}
        onWhatsApp={onWhatsApp}
        onClick={onClick}
        className="h-full"
      />
      {children}
    </div>
  );
}
