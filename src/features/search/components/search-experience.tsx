"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingState, ErrorState } from "@/components/common";
import { useSearch } from "@/features/search/hooks/use-search";
import { SearchHeader } from "@/features/search/components/search-header";
import {
  SearchDiscoveryChips,
  type DiscoveryShortcut,
  type DiscoveryShortcutId,
} from "@/features/search/components/search-discovery-chips";
import {
  SearchFilterSheet,
  countActiveFilters,
  type SearchFilterDraft,
} from "@/features/search/components/search-filter-sheet";
import { SearchResultCard } from "@/features/search/components/search-result-card";
import { SearchSuggestions } from "@/features/search/components/search-suggestions";
import { SearchEmptyState } from "@/features/search/components/search-empty-state";
import { useLocation } from "@/features/location/hooks/use-location";
import { LocationPermissionPrompt } from "@/features/location/components/location-permission-prompt";
import { LocationPicker } from "@/features/location/components/location-picker";
import type { ScoredSearchResult } from "@/features/search/types/search";

function withinDatePreset(
  item: ScoredSearchResult,
  preset: SearchFilterDraft["datePreset"],
) {
  if (preset === "any") return true;
  if (item.type !== "EVENT" || !item.startsAt) return true;
  const start = new Date(item.startsAt).getTime();
  if (!Number.isFinite(start)) return true;
  const now = Date.now();
  const horizon =
    preset === "week"
      ? now + 7 * 24 * 60 * 60 * 1000
      : now + 30 * 24 * 60 * 60 * 1000;
  return start >= now && start <= horizon;
}

export function SearchExperience() {
  const location = useLocation();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [pendingNearMe, setPendingNearMe] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [activeShortcut, setActiveShortcut] =
    useState<DiscoveryShortcutId | null>(null);
  const [datePreset, setDatePreset] =
    useState<SearchFilterDraft["datePreset"]>("any");

  const search = useSearch({
    location: location.locationId ?? undefined,
    nearMe: location.status === "granted" && Boolean(location.coords),
    lat: location.coords?.latitude,
    lng: location.coords?.longitude,
  });

  useEffect(() => {
    if (!pendingNearMe || !location.coords) return;
    setPendingNearMe(false);
    search.updateFilters({
      nearMe: true,
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingNearMe, location.coords]);

  const categories = search.suggestions?.categories ?? [];
  const trendingDiscoveries =
    search.suggestions?.popular?.length
      ? search.suggestions.popular
      : (search.suggestions?.nearby ?? []);

  const showIdle =
    !search.loading &&
    !search.filters.q.trim() &&
    !search.filters.categoryId &&
    !search.filters.type &&
    !search.filters.location &&
    !search.filters.nearMe &&
    search.filters.minPrice == null &&
    search.filters.maxPrice == null &&
    activeShortcut !== "trending" &&
    search.results.length === 0;

  const filteredResults = useMemo(
    () => search.results.filter((item) => withinDatePreset(item, datePreset)),
    [datePreset, search.results],
  );

  const filterDraft: SearchFilterDraft = {
    type: search.filters.type,
    nearMe: Boolean(search.filters.nearMe),
    minPrice: search.filters.minPrice,
    maxPrice: search.filters.maxPrice,
    datePreset,
  };

  const activeFilterCount = countActiveFilters({
    type: search.filters.type,
    nearMe: search.filters.nearMe,
    location: search.filters.location ?? location.locationId,
    minPrice: search.filters.minPrice,
    maxPrice: search.filters.maxPrice,
    datePreset,
  });

  function resolveCategoryId(slug?: string) {
    if (!slug) return undefined;
    return categories.find((c) => c.slug === slug)?.id;
  }

  function handleShortcut(shortcut: DiscoveryShortcut) {
    setActiveShortcut(shortcut.id);

    if (shortcut.id === "trending") {
      search.updateFilters({
        q: "",
        type: undefined,
        categoryId: undefined,
        nearMe: false,
        minPrice: undefined,
        maxPrice: undefined,
      });
      return;
    }

    if (shortcut.nearMe) {
      if (!location.coords) {
        setPendingNearMe(true);
        location.requestCurrentLocation();
        search.updateFilters({
          q: search.filters.q,
          type: undefined,
          categoryId: undefined,
        });
        return;
      }
      search.updateFilters({
        type: undefined,
        categoryId: undefined,
        nearMe: true,
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });
      return;
    }

    const categoryId =
      shortcut.categoryId ?? resolveCategoryId(shortcut.categorySlug);
    search.updateFilters({
      type: shortcut.type,
      categoryId,
      nearMe: false,
    });
  }

  function requestNearMe() {
    if (!location.coords) {
      setPendingNearMe(true);
      location.requestCurrentLocation();
      return;
    }
    search.updateFilters({
      nearMe: !search.filters.nearMe,
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    });
  }

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-5 pb-[calc(var(--chrome-height)+1rem)]">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-caption uppercase tracking-[0.16em] text-muted-foreground">
            Discover
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Search Atlas
          </h1>
        </div>
        <Link
          href="/assistant"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border/70 px-3 text-sm font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
        >
          <Sparkles className="size-3.5 text-primary" />
          Ask AI
        </Link>
      </div>

      <div className="sticky top-0 z-20 -mx-1 space-y-3 bg-background/90 px-1 pb-3 pt-1 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <SearchHeader
              value={search.filters.q}
              focused={inputFocused}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(value) => search.debouncedSearch(value)}
              onClear={() => {
                setActiveShortcut(null);
                search.debouncedSearch("");
              }}
              onSubmit={() => search.runSearch()}
            />
          </div>
          <SearchFilterSheet
            open={filterOpen}
            onOpenChange={setFilterOpen}
            value={filterDraft}
            locationLabel={location.locationLabel}
            activeCount={activeFilterCount}
            onNearMe={requestNearMe}
            onPickLocation={() => {
              setFilterOpen(false);
              setPickerOpen(true);
            }}
            onClearLocation={() => {
              location.clearLocation();
              search.updateFilters({
                location: undefined,
                nearMe: false,
                lat: null,
                lng: null,
              });
            }}
            onApply={(next) => {
              setDatePreset(next.datePreset);
              setActiveShortcut(null);
              search.updateFilters({
                type: next.type,
                nearMe: next.nearMe,
                minPrice: next.minPrice,
                maxPrice: next.maxPrice,
                lat: next.nearMe
                  ? location.coords?.latitude
                  : search.filters.lat,
                lng: next.nearMe
                  ? location.coords?.longitude
                  : search.filters.lng,
              });
            }}
          />
        </div>

        <SearchDiscoveryChips
          activeId={activeShortcut}
          onSelect={handleShortcut}
        />
      </div>

      {search.loading ? <LoadingState label="Finding discoveries…" /> : null}

      {search.error ? (
        <ErrorState
          title="Search unavailable"
          message={search.error}
          onRetry={() => search.runSearch()}
        />
      ) : null}

      {!search.loading && !search.error && showIdle ? (
        <SearchSuggestions
          recent={search.recentSearches}
          popularQueries={search.popularSearches}
          trending={trendingDiscoveries}
          focused={inputFocused}
          onQuery={(query) => {
            setActiveShortcut(null);
            search.runSearch({ q: query });
          }}
        />
      ) : null}

      {!search.loading &&
      !search.error &&
      search.hasSearched &&
      filteredResults.length === 0 &&
      search.businesses.length === 0 &&
      !showIdle ? (
        <SearchEmptyState
          query={search.filters.q}
          nearby={search.suggestions?.nearby ?? []}
          popular={search.suggestions?.popular ?? []}
          onPopularQuery={(query) => {
            setActiveShortcut(null);
            search.runSearch({ q: query });
          }}
        />
      ) : null}

      {!search.loading &&
      (filteredResults.length > 0 || search.businesses.length > 0) ? (
        <div className="space-y-5">
          {search.businesses.length > 0 ? (
            <section className="space-y-3">
              <h2 className="font-display text-base font-semibold">
                Businesses
              </h2>
              <ul className="space-y-2">
                {search.businesses.map((business) => (
                  <li key={business.id}>
                    <Link
                      href={`/business/${business.slug}`}
                      className="flex min-h-14 items-center gap-3 rounded-2xl border border-border/60 bg-surface/80 px-3 py-3 transition-colors hover:border-primary/40"
                    >
                      <div className="flex size-11 items-center justify-center overflow-hidden rounded-xl bg-muted font-display text-sm font-semibold">
                        {business.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={business.logoUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          business.name.slice(0, 1)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{business.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {[business.category?.name, business.location?.city]
                            .filter(Boolean)
                            .join(" · ")}
                          {business.verified ? " · Verified" : ""}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {filteredResults.length > 0 ? (
            <section className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {filteredResults.length}
                {search.hasMore ? "+" : ""} discoveries
                {search.filters.q.trim()
                  ? ` for “${search.filters.q.trim()}”`
                  : activeShortcut
                    ? ` · ${activeShortcut}`
                    : ""}
              </p>
              <div className="grid gap-5">
                {filteredResults.map((item) => (
                  <SearchResultCard key={item.id} discovery={item} />
                ))}
              </div>
              {search.hasMore ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 w-full"
                  disabled={search.loadingMore}
                  onClick={() => search.loadMore()}
                >
                  {search.loadingMore ? "Loading…" : "Load more"}
                </Button>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}

      <LocationPermissionPrompt
        open={location.showPrompt}
        onAllow={() => {
          setPendingNearMe(true);
          location.requestCurrentLocation();
        }}
        onChooseManually={() => {
          location.setShowPrompt(false);
          setPickerOpen(true);
        }}
        onSkip={() => location.skip()}
      />

      <LocationPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(selected) => {
          location.chooseManual(selected);
          search.updateFilters({
            location: selected.locationId,
            nearMe: false,
          });
        }}
      />
    </div>
  );
}
