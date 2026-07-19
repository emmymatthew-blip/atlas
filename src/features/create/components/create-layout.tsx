"use client";

import { cn } from "@/lib/utils";

export function CreateLayout({
  children,
  className,
  stickyFooter,
}: {
  children: React.ReactNode;
  className?: string;
  stickyFooter?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "atlas-optical-center mx-auto w-full max-w-lg space-y-5",
        stickyFooter
          ? "pb-[calc(var(--mobile-nav-height)+7.5rem)] md:pb-24"
          : "pb-[calc(var(--mobile-nav-height)+6rem)] md:pb-10",
        className,
      )}
    >
      {children}
      {stickyFooter ? (
        <div className="fixed inset-x-0 bottom-[var(--mobile-nav-height)] z-30 border-t border-border/70 bg-background/95 px-4 py-3 backdrop-blur md:bottom-0">
          <div className="mx-auto w-full max-w-lg">{stickyFooter}</div>
        </div>
      ) : null}
    </div>
  );
}
