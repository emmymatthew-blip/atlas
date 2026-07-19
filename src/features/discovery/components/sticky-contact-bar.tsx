"use client";

import { WhatsAppCta } from "@/components/cta/whatsapp-cta";
import { cn } from "@/lib/utils";

type StickyContactBarProps = {
  href: string;
  label: string;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
};

/**
 * Sticky contact CTA above the floating mobile nav.
 */
export function StickyContactBar({
  href,
  label,
  onClick,
  className,
  children,
}: StickyContactBarProps) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 z-30 border-t border-border/40 bg-background/80 backdrop-blur-xl",
        "bottom-[calc(var(--chrome-height))] md:bottom-0",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-lg items-center gap-2 px-4 py-3">
        <WhatsAppCta
          href={href}
          label={label}
          variant="bar"
          onClick={onClick}
          className="flex-1"
        />
        {children}
      </div>
    </div>
  );
}
