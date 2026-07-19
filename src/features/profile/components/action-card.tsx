"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { HubAction } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type ActionCardProps = {
  actions: HubAction[];
};

export function ActionCard({ actions }: ActionCardProps) {
  if (actions.length === 0) return null;

  return (
    <section className="space-y-3" aria-labelledby="continue-heading">
      <h2
        id="continue-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Continue where you left off
      </h2>
      <ul className="space-y-2.5">
        {actions.map((action) => (
          <li key={action.id}>
            <Link
              href={action.href}
              className={cn(
                "flex min-h-[4.25rem] items-center gap-3 rounded-2xl border px-4 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
                action.tone === "urgent"
                  ? "border-primary/35 bg-primary/5 hover:bg-primary/10"
                  : "border-border/50 bg-surface/90 hover:bg-muted/40",
              )}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-display text-[15px] font-semibold leading-snug">
                  {action.title}
                </p>
                <p className="text-sm text-muted-foreground">
                  {action.description}
                </p>
              </div>
              <ChevronRight
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
