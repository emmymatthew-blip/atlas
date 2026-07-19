"use client";

import type { ActivityTimelineGroup } from "@/features/interactions/types/activity";
import type { ActivityItem } from "@/features/interactions/types/activity";
import { ActivityCard } from "./activity-card";

type ActivityTimelineProps = {
  groups: ActivityTimelineGroup[];
  onOpen?: (item: ActivityItem) => void;
};

export function ActivityTimeline({ groups, onOpen }: ActivityTimelineProps) {
  if (groups.length === 0) return null;

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.id} className="space-y-3" aria-labelledby={`activity-${group.id}`}>
          <h2
            id={`activity-${group.id}`}
            className="text-caption font-semibold uppercase tracking-[0.14em] text-muted-foreground"
          >
            {group.label}
          </h2>
          <ul className="space-y-2.5">
            {group.items.map((item) => (
              <li key={item.id}>
                <ActivityCard item={item} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
