import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { ActivityTab } from "@/features/interactions/types/activity";
import { cn } from "@/lib/utils";

type ActivityEmptyStateProps = {
  tab: ActivityTab;
  className?: string;
};

const COPY: Record<
  ActivityTab,
  { title: string; description: string; cta: string; href: string }
> = {
  all: {
    title: "Your feed is waiting",
    description:
      "Save discoveries, follow businesses, and request quotes — updates will land here in one timeline.",
    cta: "Explore Discover",
    href: "/discover",
  },
  following: {
    title: "No updates yet",
    description:
      "Follow businesses you care about. When they publish services, products, or events, you’ll see them here.",
    cta: "Find businesses",
    href: "/search",
  },
  saved: {
    title: "Nothing saved yet",
    description:
      "Bookmark discoveries to revisit later. They’ll show up here with media and quick actions.",
    cta: "Start discovering",
    href: "/discover",
  },
  quotes: {
    title: "No quote activity",
    description:
      "Request a quote on a service and track replies, proposals, and decisions in this tab.",
    cta: "Browse services",
    href: "/search",
  },
  alerts: {
    title: "You're all caught up",
    description:
      "Deal endings, event reminders, quote updates, and important system notices will appear here.",
    cta: "Notification settings",
    href: "/activity?tab=alerts&prefs=1",
  },
};

export function ActivityEmptyState({ tab, className }: ActivityEmptyStateProps) {
  const copy = COPY[tab];
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/60 bg-surface/40 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="space-y-1.5">
        <p className="font-display text-lg font-semibold tracking-tight">
          {copy.title}
        </p>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          {copy.description}
        </p>
      </div>
      <Link
        href={copy.href}
        className={cn(buttonVariants(), "min-h-11")}
      >
        {copy.cta}
      </Link>
    </div>
  );
}
