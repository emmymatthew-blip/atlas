"use client";

import { COMMUNITY_DISCOVERY_TYPES } from "@/features/creator/types/creator";

const LABELS: Record<string, string> = {
  GUIDE: "Guide",
  RECOMMENDATION: "Recommendation",
  LIST: "List",
  LOCAL_TIP: "Local tip",
  POST: "General discovery",
};

type CreatorDiscoveryPickerProps = {
  value: string;
  onChange: (value: string) => void;
};

/**
 * Community discovery type picker for creator contributions.
 */
export function CreatorDiscoveryPicker({
  value,
  onChange,
}: CreatorDiscoveryPickerProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Community discovery type</p>
      <div className="grid grid-cols-2 gap-2">
        {COMMUNITY_DISCOVERY_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            className={`rounded-xl border px-3 py-2 text-left text-sm ${
              value === type
                ? "border-primary bg-primary/5"
                : "border-border/70"
            }`}
          >
            {LABELS[type] ?? type}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Examples: &quot;Best restaurants in Abuja&quot;, &quot;Weekend activities&quot;.
      </p>
    </div>
  );
}
