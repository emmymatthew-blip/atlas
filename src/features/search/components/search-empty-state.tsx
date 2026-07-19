"use client";

import { SearchResultCard } from "@/features/search/components/search-result-card";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import type { ScoredSearchResult } from "@/features/search/types/search";

type SearchEmptyStateProps = {
  query: string;
  nearby: DiscoveryWithRelations[];
  popular: DiscoveryWithRelations[];
  onPopularQuery: (query: string) => void;
};

function asScored(item: DiscoveryWithRelations): ScoredSearchResult {
  return {
    ...item,
    score: 0,
    distanceKm: null,
    scoreBreakdown: {
      text: 0,
      category: 0,
      location: 0,
      freshness: 0,
      trust: 0,
      nearby: 0,
      semantic: 0,
    },
  };
}

export function SearchEmptyState({
  query,
  nearby,
  popular,
  onPopularQuery,
}: SearchEmptyStateProps) {
  const fallback = nearby.length > 0 ? nearby : popular;

  return (
    <div className="space-y-8 py-2">
      <div className="space-y-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          {query.trim()
            ? `Nothing exact for “${query.trim()}”`
            : "Nothing matched yet"}
        </h2>
        <p className="text-sm text-muted-foreground">
          Try another shortcut, loosen filters, or explore what’s nearby.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["food near me", "weekend events", "home services", "deals"].map(
          (term) => (
            <button
              key={term}
              type="button"
              onClick={() => onPopularQuery(term)}
              className="min-h-11 rounded-full border border-border/70 px-4 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground"
            >
              {term}
            </button>
          ),
        )}
      </div>

      {fallback.length > 0 ? (
        <section className="space-y-3">
          <h3 className="font-display text-base font-semibold">
            {nearby.length > 0 ? "Nearby instead" : "Popular right now"}
          </h3>
          <div className="grid gap-5">
            {fallback.slice(0, 4).map((item) => (
              <SearchResultCard key={item.id} discovery={asScored(item)} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
