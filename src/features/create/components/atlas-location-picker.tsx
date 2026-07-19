"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  Briefcase,
  Check,
  Home,
  Landmark,
  Loader2,
  LocateFixed,
  MapPin,
  Pencil,
  Search,
  Star,
  Trees,
  WifiOff,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  AtlasGeoSelection,
  AtlasLocationValue,
  LocationSuggestion,
} from "@/features/location/types/geo";
import {
  listRecentLocations,
  pushRecentLocation,
} from "@/features/location/lib/recent-locations";
import {
  listSavedLocations,
  savedSlotMeta,
  setSavedLocation,
  type SavedLocationSlot,
} from "@/features/location/lib/saved-locations";
import {
  getCityContext,
  setCityContext,
} from "@/features/location/lib/city-context";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";

export type { AtlasLocationValue };

type AtlasLocationPickerProps = {
  value: AtlasLocationValue | null;
  onChange: (value: AtlasLocationValue | null) => void;
  optional?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
  onSelected?: (value: AtlasLocationValue) => void;
  showCurrentLocation?: boolean;
};

type PermissionUi = "idle" | "prompt" | "granted" | "denied" | "unsupported";

type NearbyCategory = { id: string; label: string; query: string };

function newSessionToken() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDistance(km: number | null | undefined) {
  if (km == null || !Number.isFinite(km)) return null;
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  return `${km.toFixed(1)} km away`;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-sm bg-primary/20 px-0.5 text-inherit">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function SuggestionIcon({
  icon,
  className,
}: {
  icon: LocationSuggestion["icon"];
  className?: string;
}) {
  if (icon === "park") return <Trees className={className} />;
  if (icon === "landmark") return <Landmark className={className} />;
  return <MapPin className={className} />;
}

function SavedSlotIcon({ slot }: { slot: SavedLocationSlot }) {
  if (slot === "home") return <Home className="size-4" />;
  if (slot === "work") return <Briefcase className="size-4" />;
  return <Star className="size-4" />;
}

function toValue(selection: AtlasGeoSelection): AtlasLocationValue {
  return {
    locationId: selection.locationId,
    placeId: selection.placeId,
    label: selection.label,
    formattedAddress: selection.formattedAddress,
    latitude: selection.latitude,
    longitude: selection.longitude,
    country: selection.country,
    region: selection.region,
    city: selection.city,
    district: selection.district,
    timezone: selection.timezone,
    currencyCode: selection.currencyCode,
  };
}

function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-1.5 p-1.5" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-3 rounded-xl px-3 py-3"
        >
          <div className="size-9 rounded-xl bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/3 rounded bg-muted" />
            <div className="h-3 w-1/2 rounded bg-muted/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AtlasLocationPicker({
  value,
  onChange,
  optional = false,
  label = "Location",
  placeholder = "Search city, district, landmark or address",
  className,
  onSelected,
  showCurrentLocation = true,
}: AtlasLocationPickerProps) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sessionTokenRef = useRef(newSessionToken());
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [editing, setEditing] = useState(!value?.locationId);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<PermissionUi>("idle");
  const [isOffline, setIsOffline] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [cityLabel, setCityLabel] = useState<string | null>(null);
  const [recent, setRecent] = useState(listRecentLocations);
  const [saved, setSaved] = useState(listSavedLocations);
  const [nearby, setNearby] = useState<LocationSuggestion[]>([]);
  const [nearbyCategories, setNearbyCategories] = useState<NearbyCategory[]>(
    [],
  );
  const [nearbyQuery, setNearbyQuery] = useState<string | null>(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setEditing(!value?.locationId);
  }, [value?.locationId]);

  useEffect(() => {
    const ctx = getCityContext();
    if (ctx?.latitude != null && ctx.longitude != null) {
      setCoords({ lat: ctx.latitude, lng: ctx.longitude });
      setCityLabel(ctx.city ?? ctx.label);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sync = () => {
      const offline = !navigator.onLine;
      setIsOffline(offline);
      if (offline) trackGeoEvent("geo_offline_mode");
    };
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setPermission("unsupported");
      return;
    }
    if (!navigator.permissions?.query) {
      setPermission("prompt");
      return;
    }
    void navigator.permissions
      .query({ name: "geolocation" })
      .then((status) => {
        const apply = () => {
          if (status.state === "granted") {
            setPermission("granted");
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setCoords({
                  lat: pos.coords.latitude,
                  lng: pos.coords.longitude,
                });
              },
              () => undefined,
              { maximumAge: 120_000, timeout: 8000 },
            );
          } else if (status.state === "denied") setPermission("denied");
          else setPermission("prompt");
        };
        apply();
        status.onchange = apply;
      })
      .catch(() => setPermission("prompt"));
  }, []);

  const loadNearby = useCallback(
    async (origin: { lat: number; lng: number }, q?: string | null) => {
      setNearbyLoading(true);
      try {
        const params = new URLSearchParams({
          lat: String(origin.lat),
          lng: String(origin.lng),
        });
        if (q) params.set("q", q);
        const response = await fetch(`/api/v1/locations/nearby?${params}`);
        const payload = await response.json();
        if (response.ok && payload.success) {
          setNearby(payload.data.suggestions ?? []);
          setNearbyCategories(payload.data.categories ?? []);
          trackGeoEvent("geo_nearby_search", {
            result_count: payload.data.suggestions?.length ?? 0,
            source: payload.data.source ?? null,
          });
        }
      } catch {
        // keep prior nearby
      } finally {
        setNearbyLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!coords || query.trim().length >= 2) return;
    void loadNearby(coords, nearbyQuery);
  }, [coords, nearbyQuery, query, loadNearby]);

  const applySelection = useCallback(
    (selection: AtlasGeoSelection, meta?: { via?: string }) => {
      const next = toValue(selection);
      onChange(next);
      onSelected?.(next);
      pushRecentLocation(next);
      setRecent(listRecentLocations());
      setQuery("");
      setSuggestions([]);
      setActiveIndex(-1);
      setError(null);
      setEditing(false);
      sessionTokenRef.current = newSessionToken();

      if (selection.city || selection.country) {
        setCityContext({
          locationId: selection.locationId,
          country: selection.country ?? null,
          countryCode: null,
          region: selection.region ?? null,
          city: selection.city ?? null,
          district: selection.district ?? null,
          timezone: selection.timezone ?? null,
          currencyCode: selection.currencyCode ?? null,
          latitude: selection.latitude,
          longitude: selection.longitude,
          label: selection.label,
          detectedAt: Date.now(),
        });
        setCityLabel(selection.city ?? selection.label);
      }

      if (meta?.via === "current") {
        trackGeoEvent("geo_current_location_used", {
          location_id: selection.locationId,
        });
      }
    },
    [onChange, onSelected],
  );

  const loadSuggestions = useCallback(
    async (q: string) => {
      if (q.trim().length < 2) {
        setSuggestions([]);
        setSource(null);
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);
      trackGeoEvent("geo_manual_search", { query_length: q.trim().length });
      try {
        const params = new URLSearchParams({
          q: q.trim(),
          sessionToken: sessionTokenRef.current,
        });
        if (coords) {
          params.set("lat", String(coords.lat));
          params.set("lng", String(coords.lng));
        }
        if (cityLabel) params.set("city", cityLabel);
        const response = await fetch(
          `/api/v1/locations/autocomplete?${params}`,
          { signal: controller.signal },
        );
        const payload = await response.json();
        if (controller.signal.aborted) return;
        if (response.ok && payload.success) {
          const rows = payload.data.suggestions ?? [];
          setSuggestions(rows);
          setSource(payload.data.source ?? null);
          setVisibleCount(12);
          setActiveIndex(-1);
          if (rows.length === 0) {
            trackGeoEvent("geo_empty_results", {
              query_length: q.trim().length,
            });
          }
          if (
            payload.data.source === "atlas" ||
            payload.data.source === "offline"
          ) {
            trackGeoEvent("geo_offline_mode", {
              source: payload.data.source,
            });
          }
        } else {
          setSuggestions([]);
          setError(payload?.error?.message ?? "Search failed");
        }
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        setSuggestions([]);
        setError("Location search unavailable — using offline sources.");
        setSource("offline");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [coords, cityLabel],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void loadSuggestions(query);
    }, query ? 280 : 0);
    return () => window.clearTimeout(handle);
  }, [query, loadSuggestions]);

  async function resolveSuggestion(
    suggestion: LocationSuggestion,
    via: "autocomplete" | "nearby" | "recent" | "saved" = "autocomplete",
  ) {
    setResolving(true);
    setError(null);
    if (via === "autocomplete") {
      trackGeoEvent("geo_autocomplete_clicked", {
        location_id: suggestion.locationId,
      });
    } else if (via === "recent") {
      trackGeoEvent("geo_recent_selected", {
        location_id: suggestion.locationId,
      });
    } else if (via === "saved") {
      trackGeoEvent("geo_saved_selected", {
        location_id: suggestion.locationId,
      });
    } else if (via === "nearby") {
      trackGeoEvent("geo_nearby_search", { source: "chip_result" });
    }

    try {
      if (suggestion.locationId && !suggestion.providerPlaceId) {
        applySelection({
          locationId: suggestion.locationId,
          placeId: suggestion.placeId,
          label: suggestion.label,
          formattedAddress: suggestion.secondaryLabel,
          latitude: suggestion.latitude ?? null,
          longitude: suggestion.longitude ?? null,
          source: "atlas",
          isPlace: Boolean(suggestion.placeId),
        });
        return;
      }

      const response = await fetch("/api/v1/locations/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerPlaceId: suggestion.providerPlaceId,
          provider:
            suggestion.provider === "atlas" ? null : suggestion.provider,
          googlePlaceId:
            suggestion.provider === "google"
              ? suggestion.providerPlaceId
              : null,
          locationId: suggestion.locationId,
          placeId: suggestion.placeId,
          sessionToken: sessionTokenRef.current,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setError(payload?.error?.message ?? "Could not resolve location");
        return;
      }
      applySelection(payload.data.selection as AtlasGeoSelection);
    } catch {
      setError("Could not resolve location");
    } finally {
      setResolving(false);
    }
  }

  function prefetchSuggestion(suggestion: LocationSuggestion) {
    if (!suggestion.providerPlaceId || suggestion.provider === "atlas") return;
    void fetch("/api/v1/locations/prefetch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerPlaceId: suggestion.providerPlaceId,
        provider: suggestion.provider,
        sessionToken: sessionTokenRef.current,
      }),
    }).catch(() => undefined);
  }

  function requestCurrentLocation() {
    if (!navigator.geolocation) {
      setPermission("unsupported");
      setError(
        "Location is not supported in this browser. Search manually instead.",
      );
      return;
    }

    setLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setPermission("granted");
        trackGeoEvent("geo_permission_granted");
        const origin = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoords(origin);
        try {
          const response = await fetch("/api/v1/locations/reverse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              latitude: origin.lat,
              longitude: origin.lng,
            }),
          });
          const payload = await response.json();
          if (!response.ok || !payload.success) {
            setError(
              payload?.error?.message ??
                "Could not resolve your current location. Search manually.",
            );
            return;
          }
          applySelection(payload.data.selection as AtlasGeoSelection, {
            via: "current",
          });
          void loadNearby(origin);
        } catch {
          setError(
            "Could not resolve your current location. Search manually.",
          );
        } finally {
          setLocating(false);
        }
      },
      (geoError) => {
        setLocating(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setPermission("denied");
          trackGeoEvent("geo_permission_denied");
          setError(null);
        } else {
          setError(
            "Could not read your location. Check signal and try again, or search manually.",
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const list = suggestions.slice(0, visibleCount);
    if (!list.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % list.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? list.length - 1 : i - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      void resolveSuggestion(list[activeIndex]!, "autocomplete");
    } else if (event.key === "Escape") {
      setSuggestions([]);
      setActiveIndex(-1);
    }
  }

  function saveCurrentAs(slot: SavedLocationSlot) {
    if (!value?.locationId) return;
    setSavedLocation(slot, value);
    setSaved(listSavedLocations());
    trackGeoEvent("geo_saved_selected", {
      location_id: value.locationId,
      source: slot,
    });
  }

  const busy = loading || resolving || locating;
  const showBrowse =
    editing && query.trim().length < 2 && !value?.locationId;
  const showResults = editing && query.trim().length >= 2;
  const visibleSuggestions = suggestions.slice(0, visibleCount);

  const previewLines = useMemo(() => {
    if (!value) return [];
    return [
      value.district,
      value.city,
      value.region,
      value.country,
    ].filter(Boolean) as string[];
  }, [value]);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {label}
          {optional ? (
            <span className="ml-1 font-normal text-muted-foreground">
              (optional)
            </span>
          ) : null}
        </p>
        <div className="flex items-center gap-2">
          {isOffline || source === "offline" || source === "atlas" ? (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
              role="status"
            >
              <WifiOff className="size-3" />
              Offline
            </span>
          ) : null}
          {cityLabel ? (
            <span className="text-[11px] text-muted-foreground">
              Near {cityLabel}
            </span>
          ) : null}
        </div>
      </div>

      {!editing && value?.locationId ? (
        <div
          className="animate-in fade-in-0 zoom-in-95 overflow-hidden rounded-2xl border border-primary/40 bg-primary/5 duration-200"
          aria-live="polite"
        >
          {value.latitude != null && value.longitude != null ? (
            <div className="relative h-28 w-full overflow-hidden bg-muted/40 sm:h-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/v1/locations/static-map?lat=${value.latitude}&lng=${value.longitude}&w=640&h=200`}
                alt={`Map of ${value.label}`}
                className="size-full object-cover"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
            </div>
          ) : null}
          <div className="space-y-3 p-3.5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                {value.placeId ? (
                  <Landmark className="size-4" />
                ) : (
                  <MapPin className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-semibold tracking-tight">
                  {value.label}
                </p>
                {previewLines.map((line) => (
                  <p key={line} className="text-xs text-muted-foreground">
                    {line}
                  </p>
                ))}
                {value.formattedAddress &&
                !previewLines.includes(value.formattedAddress) ? (
                  <p className="text-xs text-muted-foreground">
                    {value.formattedAddress}
                  </p>
                ) : null}
                <p className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary">
                  <Check className="size-3.5" />
                  Selected
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium"
                onClick={() => {
                  setEditing(true);
                  inputRef.current?.focus();
                }}
              >
                <Pencil className="size-3.5" />
                Change
              </button>
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium text-muted-foreground"
                onClick={() => {
                  onChange(null);
                  setEditing(true);
                }}
              >
                <X className="size-3.5" />
                Clear
              </button>
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium"
                onClick={() => saveCurrentAs("home")}
              >
                🏠 Home
              </button>
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium"
                onClick={() => saveCurrentAs("work")}
              >
                💼 Work
              </button>
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium"
                onClick={() => saveCurrentAs("favorite")}
              >
                ⭐ Favorite
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {showCurrentLocation ? (
            <div className="space-y-2">
              {permission === "denied" ? (
                <div
                  role="status"
                  className="rounded-2xl border border-border/80 bg-muted/30 px-3.5 py-3"
                >
                  <p className="text-sm font-medium">
                    Location permission denied
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Enable location access in your browser or continue searching
                    manually.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={requestCurrentLocation}
                      className="min-h-10 rounded-xl bg-primary px-3 text-xs font-medium text-primary-foreground"
                    >
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={() => inputRef.current?.focus()}
                      className="min-h-10 rounded-xl border border-border px-3 text-xs font-medium"
                    >
                      Search manually
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={requestCurrentLocation}
                  disabled={busy || permission === "unsupported"}
                  aria-label="Use my current location"
                  className={cn(
                    "flex min-h-14 w-full items-center gap-3 rounded-2xl border border-primary/35 bg-primary/8 px-3.5 py-3 text-left transition-all",
                    "hover:bg-primary/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    "disabled:opacity-60",
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    {locating ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      <LocateFixed className="size-5" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold tracking-tight">
                      Use My Current Location
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {locating
                        ? "Detecting your position…"
                        : permission === "unsupported"
                          ? "Not available in this browser"
                          : "Fastest way to set your area"}
                    </span>
                  </span>
                </button>
              )}
            </div>
          ) : null}

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              className="h-12 rounded-xl pl-9 pr-10 text-base sm:text-sm"
              aria-label={label}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-expanded={suggestions.length > 0}
              aria-activedescendant={
                activeIndex >= 0
                  ? `${listId}-option-${activeIndex}`
                  : undefined
              }
              autoComplete="off"
              role="combobox"
            />
            {busy ? (
              <Loader2
                className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
                aria-hidden
              />
            ) : null}
          </div>

          {error ? (
            <p className="text-xs text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          {showBrowse ? (
            <div className="space-y-4">
              {saved.length > 0 ? (
                <section className="space-y-2">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Saved
                  </p>
                  <div className="space-y-1">
                    {saved.map((item) => {
                      const meta = savedSlotMeta(item.slot);
                      return (
                        <button
                          key={item.slot}
                          type="button"
                          className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/60"
                          onClick={() => {
                            trackGeoEvent("geo_saved_selected", {
                              location_id: item.locationId,
                              source: item.slot,
                            });
                            onChange(item);
                            onSelected?.(item);
                            pushRecentLocation(item);
                            setRecent(listRecentLocations());
                            setEditing(false);
                          }}
                        >
                          <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                            <SavedSlotIcon slot={item.slot} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-medium">
                              {meta.emoji} {meta.title}
                            </span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {item.label}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {recent.length > 0 ? (
                <section className="space-y-2">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Recent
                  </p>
                  <div className="space-y-1">
                    {recent.map((item) => (
                      <button
                        key={`${item.locationId}:${item.placeId ?? ""}`}
                        type="button"
                        className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/60"
                        onClick={() => {
                          trackGeoEvent("geo_recent_selected", {
                            location_id: item.locationId,
                          });
                          onChange(item);
                          onSelected?.(item);
                          pushRecentLocation(item);
                          setRecent(listRecentLocations());
                          setEditing(false);
                        }}
                      >
                        <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                          <MapPin className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium">
                            {item.label}
                          </span>
                          {item.city || item.formattedAddress ? (
                            <span className="block truncate text-xs text-muted-foreground">
                              {[item.district, item.city]
                                .filter(Boolean)
                                .join(", ") || item.formattedAddress}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {coords ? (
                <section className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Nearby
                    </p>
                  </div>
                  {nearbyCategories.length > 0 ? (
                    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {nearbyCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setNearbyQuery(cat.query)}
                          className={cn(
                            "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                            nearbyQuery === cat.query
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border text-muted-foreground hover:bg-muted/50",
                          )}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className="max-h-56 overflow-y-auto rounded-2xl border border-border/70 bg-surface/80 p-1.5">
                    {nearbyLoading ? (
                      <SkeletonRows count={3} />
                    ) : nearby.length === 0 ? (
                      <p className="px-3 py-5 text-center text-sm text-muted-foreground">
                        No nearby places yet.
                      </p>
                    ) : (
                      nearby.slice(0, 8).map((item) => (
                        <SuggestionRow
                          key={item.id}
                          item={item}
                          query=""
                          active={false}
                          onHover={() => prefetchSuggestion(item)}
                          onSelect={() =>
                            void resolveSuggestion(item, "nearby")
                          }
                        />
                      ))
                    )}
                  </div>
                </section>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Try “Wuse 2”, “Jabi Lake Mall”, “Lekki Phase 1”, or use
                  Current Location.
                </p>
              )}
            </div>
          ) : null}

          {showResults ? (
            <div
              id={listId}
              role="listbox"
              aria-label="Location suggestions"
              className="max-h-72 overflow-y-auto rounded-2xl border border-border/70 bg-surface/80 p-1.5"
              onScroll={(event) => {
                const el = event.currentTarget;
                if (
                  el.scrollTop + el.clientHeight >= el.scrollHeight - 40 &&
                  visibleCount < suggestions.length
                ) {
                  setVisibleCount((n) => Math.min(n + 12, suggestions.length));
                }
              }}
            >
              {loading && suggestions.length === 0 ? (
                <SkeletonRows />
              ) : suggestions.length === 0 ? (
                <div className="space-y-3 px-3 py-5 text-center">
                  <p className="text-sm font-medium">
                    No matching locations found.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Try another area or address.
                  </p>
                  {nearby.length > 0 ? (
                    <div className="space-y-1 pt-2 text-left">
                      <p className="px-1 text-xs font-semibold text-muted-foreground uppercase">
                        Nearby popular
                      </p>
                      {nearby.slice(0, 4).map((item) => (
                        <SuggestionRow
                          key={item.id}
                          item={item}
                          query=""
                          active={false}
                          onHover={() => prefetchSuggestion(item)}
                          onSelect={() =>
                            void resolveSuggestion(item, "nearby")
                          }
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                visibleSuggestions.map((item, index) => (
                  <SuggestionRow
                    key={item.id}
                    id={`${listId}-option-${index}`}
                    item={item}
                    query={query}
                    active={index === activeIndex}
                    onHover={() => {
                      setActiveIndex(index);
                      prefetchSuggestion(item);
                    }}
                    onSelect={() =>
                      void resolveSuggestion(item, "autocomplete")
                    }
                  />
                ))
              )}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function SuggestionRow({
  id,
  item,
  query,
  active,
  onHover,
  onSelect,
}: {
  id?: string;
  item: LocationSuggestion;
  query: string;
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
}) {
  const distance = formatDistance(item.distanceKm);
  return (
    <button
      id={id}
      type="button"
      role="option"
      aria-selected={active}
      onMouseEnter={onHover}
      onFocus={onHover}
      onClick={onSelect}
      className={cn(
        "flex min-h-12 w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
        active ? "bg-primary/10 text-foreground" : "hover:bg-muted/60",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border",
          active
            ? "border-primary/40 bg-primary/15 text-primary"
            : "border-border/70 bg-muted/40 text-muted-foreground",
        )}
      >
        <SuggestionIcon icon={item.icon ?? "pin"} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">
          <HighlightMatch text={item.label} query={query} />
        </span>
        {item.secondaryLabel ? (
          <span className="block text-xs text-muted-foreground">
            {item.categoryLabel
              ? `${item.categoryLabel} · ${item.secondaryLabel}`
              : item.secondaryLabel}
          </span>
        ) : item.categoryLabel ? (
          <span className="block text-xs text-muted-foreground">
            {item.categoryLabel}
          </span>
        ) : null}
        {distance ? (
          <span className="mt-0.5 block text-[11px] font-medium text-muted-foreground">
            {distance}
          </span>
        ) : null}
      </span>
    </button>
  );
}
