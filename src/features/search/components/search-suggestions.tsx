"use client";

import { Clock3, Flame, Sparkles } from "lucide-react";
import Link from "next/link";
import { SearchResultCard } from "@/features/search/components/search-result-card";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";
import type { ScoredSearchResult } from "@/features/search/types/search";

type SearchSuggestionsProps = {
  recent: Array<{ id: string; query: string }>;
  popularQueries: string[];
  trending: DiscoveryWithRelations[];
  focused: boolean;
  onQuery: (query: string) => void;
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

export function SearchSuggestions({
  recent,
  popularQueries,
  trending,
  focused,
  onQuery,
}: SearchSuggestionsProps) {
  return (
    <div className="space-y-8 py-1">
      {(focused || recent.length > 0) && recent.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock3 className="size-4 text-muted-foreground" />
            <h2 className="font-display text-base font-semibold">Recent</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuery(item.query)}
                className="min-h-11 rounded-full border border-border/70 bg-surface/70 px-4 text-sm text-foreground transition-colors hover:border-primary/40"
              >
                {item.query}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {popularQueries.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Flame className="size-4 text-primary" />
            <h2 className="font-display text-base font-semibold">
              Trending searches
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {popularQueries.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onQuery(term)}
                className="min-h-11 rounded-full border border-border/50 bg-muted/30 px-4 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {term}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {trending.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-premium" />
              <h2 className="font-display text-base font-semibold">
                Worth discovering
              </h2>
            </div>
            <Link
              href="/discover"
              className="text-sm font-medium text-primary hover:underline"
            >
              Open feed
            </Link>
          </div>
          <div className="grid gap-5">
            {trending.slice(0, 4).map((item) => (
              <SearchResultCard key={item.id} discovery={asScored(item)} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
