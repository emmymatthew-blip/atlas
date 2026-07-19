"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type DiscoveryShortcutId = string;

export type DiscoveryShortcut = {
  id: DiscoveryShortcutId;
  label: string;
  /** Discovery type filter when set */
  type?: string;
  /** Match category by id when set (from DB taxonomy) */
  categoryId?: string;
  /** Match category by slug when set */
  categorySlug?: string;
  /** Prefer near-me / places exploration */
  nearMe?: boolean;
};

/** Intent shortcuts — category chips are loaded from the taxonomy API. */
const TYPE_SHORTCUTS: DiscoveryShortcut[] = [
  { id: "trending", label: "Trending" },
  { id: "services", label: "Services", type: "SERVICE" },
  { id: "events", label: "Events", type: "EVENT" },
  { id: "deals", label: "Deals", type: "DEAL" },
  { id: "places", label: "Places", nearMe: true },
  { id: "jobs", label: "Jobs", type: "JOB" },
];

type SearchDiscoveryChipsProps = {
  activeId: DiscoveryShortcutId | null;
  onSelect: (shortcut: DiscoveryShortcut) => void;
};

export function SearchDiscoveryChips({
  activeId,
  onSelect,
}: SearchDiscoveryChipsProps) {
  const [shortcuts, setShortcuts] = useState<DiscoveryShortcut[]>(TYPE_SHORTCUTS);

  useEffect(() => {
    void fetch("/api/v1/categories?popular=1")
      .then((r) => r.json())
      .then((payload) => {
        if (!payload.success || !Array.isArray(payload.data)) return;
        const popular: DiscoveryShortcut[] = payload.data
          .slice(0, 6)
          .map(
            (row: { id: string; name: string; slug: string }) => ({
              id: `cat-${row.slug}`,
              label: row.name,
              categoryId: row.id,
              categorySlug: row.slug,
            }),
          );
        // Keep type intents first, then popular taxonomy roots from DB
        const seen = new Set(TYPE_SHORTCUTS.map((s) => s.id));
        const merged = [
          ...TYPE_SHORTCUTS,
          ...popular.filter((s) => !seen.has(s.id)),
        ];
        setShortcuts(merged);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="Discovery categories"
    >
      {shortcuts.map((shortcut) => {
        const active = activeId === shortcut.id;
        return (
          <button
            key={shortcut.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(shortcut)}
            className={cn(
              "min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 bg-surface/60 text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            {shortcut.label}
          </button>
        );
      })}
    </div>
  );
}

/** @deprecated Prefer loading from /api/v1/categories — kept for type imports */
export const DISCOVERY_SHORTCUTS = TYPE_SHORTCUTS;
