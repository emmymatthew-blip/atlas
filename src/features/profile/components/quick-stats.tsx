"use client";

import Link from "next/link";
import type { HubStat } from "@/features/profile/types/hub";
import { cn } from "@/lib/utils";

type QuickStatsProps = {
  stats: HubStat[];
  className?: string;
};

export function QuickStats({ stats, className }: QuickStatsProps) {
  if (stats.length === 0) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-label="Quick overview"
    >
      <h2 className="font-display text-lg font-semibold tracking-tight">
        Overview
      </h2>
      <div
        className={cn(
          "grid gap-2",
          stats.length === 1 && "grid-cols-1",
          stats.length === 2 && "grid-cols-2",
          stats.length >= 3 && "grid-cols-2 sm:grid-cols-3",
        )}
      >
        {stats.map((stat) => (
          <Link
            key={stat.key}
            href={stat.href}
            className="rounded-2xl border border-border/50 bg-surface/90 px-3 py-3.5 text-center shadow-soft outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <p className="font-display text-xl font-semibold tabular-nums tracking-tight">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              {stat.label}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
