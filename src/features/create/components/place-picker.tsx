"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Landmark, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type PlaceOption = {
  id: string;
  name: string;
  description?: string | null;
  locationId?: string | null;
  placeType?: string | null;
  location?: {
    city?: string | null;
    district?: string | null;
    country?: string | null;
  } | null;
};

type PlacePickerProps = {
  places?: PlaceOption[];
  value: string;
  onChange: (placeId: string, place?: PlaceOption) => void;
  /** When set, only places in this location are shown (and API filters). */
  locationId?: string;
  optional?: boolean;
  label?: string;
};

export function PlacePicker({
  places: placesProp,
  value,
  onChange,
  locationId,
  optional = true,
  label = "Place",
}: PlacePickerProps) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<PlaceOption[]>(placesProp ?? []);
  const [loading, setLoading] = useState(!placesProp?.length);

  const load = useCallback(async () => {
    if (placesProp?.length) {
      setPlaces(placesProp);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (locationId) params.set("locationId", locationId);
      if (query.trim()) params.set("q", query.trim());
      const response = await fetch(`/api/v1/locations?${params}`);
      const payload = await response.json();
      if (response.ok && payload.success) {
        setPlaces(payload.data.places ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [placesProp, locationId, query]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void load();
    }, query ? 250 : 0);
    return () => window.clearTimeout(handle);
  }, [load, query]);

  useEffect(() => {
    // Clear invalid selection when location filter changes
    if (!value || !locationId) return;
    const current = places.find((p) => p.id === value);
    if (current?.locationId && current.locationId !== locationId) {
      onChange("", undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-check when location filter changes
  }, [locationId]);

  const filtered = useMemo(() => {
    let list = places;
    if (locationId) {
      list = list.filter(
        (p) => !p.locationId || p.locationId === locationId,
      );
    }
    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 16);
    return list
      .filter((item) => {
        const haystack = [
          item.name,
          item.description,
          item.placeType,
          item.location?.district,
          item.location?.city,
          item.location?.country,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 24);
  }, [places, locationId, query]);

  const selected = places.find((item) => item.id === value) ?? null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {label}
          {optional ? (
            <span className="ml-1 font-normal text-muted-foreground">
              (optional)
            </span>
          ) : null}
        </p>
        {value ? (
          <button
            type="button"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
            onClick={() => onChange("", undefined)}
          >
            Clear
          </button>
        ) : null}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search places, malls, landmarks…"
          className="h-11 rounded-xl pl-9"
          aria-label="Search places"
        />
      </div>

      {selected ? (
        <div className="flex items-start gap-3 rounded-2xl border border-primary/35 bg-primary/8 px-3.5 py-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Landmark className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{selected.name}</p>
            <p className="text-xs text-muted-foreground">
              {[
                selected.placeType,
                selected.location?.district,
                selected.location?.city,
              ]
                .filter(Boolean)
                .join(" · ") || "Selected place"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Clear place"
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => onChange("", undefined)}
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      <div
        role="listbox"
        aria-label="Places"
        className="max-h-56 space-y-1 overflow-y-auto rounded-2xl border border-border/70 bg-surface/80 p-1.5"
      >
        {loading ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            Loading places…
          </p>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            {query
              ? `No places match “${query}”.`
              : locationId
                ? "No places for this location yet."
                : "No places available."}
          </p>
        ) : (
          filtered.map((place) => {
            const active = place.id === value;
            return (
              <button
                key={place.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(place.id, place);
                  setQuery("");
                }}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                  active ? "bg-primary/10" : "hover:bg-muted/60",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                >
                  {active ? <Check className="size-3" /> : null}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{place.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {[
                      place.placeType,
                      place.location?.district,
                      place.location?.city,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
