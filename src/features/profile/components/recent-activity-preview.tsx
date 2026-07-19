"use client";

import Link from "next/link";
import type { PersonalHubData } from "@/features/profile/types/hub";
import { relativeTimestamp } from "@/features/interactions/utils/activity-timeline";

type RecentActivityPreviewProps = {
  items: PersonalHubData["recentActivity"];
};

export function RecentActivityPreview({ items }: RecentActivityPreviewProps) {
  return (
    <section className="space-y-3" aria-labelledby="recent-activity-heading">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="recent-activity-heading"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Recent activity
        </h2>
        <Link href="/activity" className="text-sm font-medium text-primary">
          See all
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-surface/40 px-4 py-8 text-center">
          <p className="font-display text-base font-semibold">Nothing yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Saves, publishes, and quotes will show up here.
          </p>
          <Link
            href="/discover"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary"
          >
            Explore Discover
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/90">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {item.title}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.subtitle}
                  </span>
                </span>
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                  {relativeTimestamp(item.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
