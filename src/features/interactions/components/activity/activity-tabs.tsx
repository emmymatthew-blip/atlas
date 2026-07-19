"use client";

import type { ActivityTab } from "@/features/interactions/types/activity";
import { cn } from "@/lib/utils";

const TABS: Array<{ id: ActivityTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "following", label: "Following" },
  { id: "saved", label: "Saved" },
  { id: "quotes", label: "Quotes" },
  { id: "alerts", label: "Alerts" },
];

type ActivityTabsProps = {
  value: ActivityTab;
  unreadAlerts?: number;
  onChange: (tab: ActivityTab) => void;
};

export function ActivityTabs({
  value,
  unreadAlerts = 0,
  onChange,
}: ActivityTabsProps) {
  return (
    <div
      className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="Activity sections"
    >
      {TABS.map((tab) => {
        const active = value === tab.id;
        const showBadge = tab.id === "alerts" && unreadAlerts > 0;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/60 bg-surface/80 text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            {showBadge ? (
              <span
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-semibold",
                  active
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-primary text-primary-foreground",
                )}
              >
                {unreadAlerts > 9 ? "9+" : unreadAlerts}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
