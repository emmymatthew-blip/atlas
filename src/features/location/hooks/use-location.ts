"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackClientEvent } from "@/features/analytics/services/client-analytics";
import { readJson, writeJson } from "@/lib/offline/storage";

export type GeoCoords = {
  latitude: number;
  longitude: number;
};

export type LocationPermissionStatus =
  | "idle"
  | "prompt"
  | "granted"
  | "denied"
  | "unsupported"
  | "skipped";

const STORAGE_KEY = "atlas:location";

type StoredLocation = {
  status: LocationPermissionStatus;
  coords?: GeoCoords | null;
  locationId?: string | null;
  locationLabel?: string | null;
  /** Opt-in continuous updates for nearby / travel mode */
  watchEnabled?: boolean;
  travelMode?: boolean;
};

function haversineKm(a: GeoCoords, b: GeoCoords) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Location intelligence for nearby discovery + travel mode.
 * Web cannot do true background GPS — watchPosition runs while the tab is active.
 * Native apps will reuse the same preference flags via API.
 */
export function useLocation() {
  const [status, setStatus] = useState<LocationPermissionStatus>("idle");
  const [coords, setCoords] = useState<GeoCoords | null>(null);
  const [locationId, setLocationId] = useState<string | null>(null);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [watchEnabled, setWatchEnabled] = useState(false);
  const [travelMode, setTravelMode] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const lastSignificantRef = useRef<GeoCoords | null>(null);

  const persist = useCallback((next: StoredLocation) => {
    writeJson(STORAGE_KEY, next);
    setStatus(next.status);
    setCoords(next.coords ?? null);
    setLocationId(next.locationId ?? null);
    setLocationLabel(next.locationLabel ?? null);
    setWatchEnabled(Boolean(next.watchEnabled));
    setTravelMode(Boolean(next.travelMode));
  }, []);

  useEffect(() => {
    const stored = readJson<StoredLocation>(STORAGE_KEY);
    if (!stored) {
      setShowPrompt(true);
      setStatus("prompt");
      return;
    }
    setStatus(stored.status);
    setCoords(stored.coords ?? null);
    setLocationId(stored.locationId ?? null);
    setLocationLabel(stored.locationLabel ?? null);
    setWatchEnabled(Boolean(stored.watchEnabled));
    setTravelMode(Boolean(stored.travelMode));
    setShowPrompt(stored.status === "prompt" || stored.status === "idle");
    lastSignificantRef.current = stored.coords ?? null;
  }, []);

  const stopWatch = useCallback(() => {
    if (watchIdRef.current != null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startWatch = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    stopWatch();
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const nextCoords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        const previous = lastSignificantRef.current;
        const movedKm = previous ? haversineKm(previous, nextCoords) : 999;
        // Significant change (~500m) or travel mode → update nearby context
        if (movedKm >= 0.5) {
          lastSignificantRef.current = nextCoords;
          persist({
            status: "granted",
            coords: nextCoords,
            locationId,
            locationLabel: locationLabel ?? "Near me",
            watchEnabled: true,
            travelMode,
          });
          trackClientEvent({
            event: "location_changed",
            properties: {
              source: travelMode ? "travel_mode" : "watch",
            },
          });
        }
      },
      () => {
        // Keep last known coords; do not spam denials
      },
      {
        enableHighAccuracy: travelMode,
        maximumAge: travelMode ? 15_000 : 60_000,
        timeout: 20_000,
      },
    );
  }, [locationId, locationLabel, persist, stopWatch, travelMode]);

  useEffect(() => {
    if (watchEnabled && status === "granted") {
      startWatch();
    } else {
      stopWatch();
    }
    return () => stopWatch();
  }, [watchEnabled, status, startWatch, stopWatch]);

  const requestCurrentLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      persist({ status: "unsupported", coords: null });
      setError("Location is not supported on this device.");
      setShowPrompt(false);
      return;
    }

    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        lastSignificantRef.current = nextCoords;
        persist({
          status: "granted",
          coords: nextCoords,
          locationId,
          locationLabel: locationLabel ?? "Near me",
          watchEnabled,
          travelMode,
        });
        setShowPrompt(false);
        trackClientEvent({
          event: "location_permission_granted",
          properties: { source: "geolocation" },
        });
      },
      (geoError) => {
        persist({
          status: "denied",
          coords: null,
          locationId,
          locationLabel,
          watchEnabled: false,
          travelMode: false,
        });
        setError(geoError.message || "Location permission denied.");
        setShowPrompt(false);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60_000 },
    );
  }, [locationId, locationLabel, persist, travelMode, watchEnabled]);

  const chooseManual = useCallback(
    (input: { locationId: string; label: string }) => {
      persist({
        status: "granted",
        coords: null,
        locationId: input.locationId,
        locationLabel: input.label,
        watchEnabled: false,
        travelMode: false,
      });
      setShowPrompt(false);
      void fetch("/api/v1/locations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locationId: input.locationId }),
      }).catch(() => undefined);
    },
    [persist],
  );

  const skip = useCallback(() => {
    persist({
      status: "skipped",
      coords: null,
      locationId: null,
      locationLabel: null,
      watchEnabled: false,
      travelMode: false,
    });
    setShowPrompt(false);
  }, [persist]);

  const clearLocation = useCallback(() => {
    stopWatch();
    persist({
      status: "prompt",
      coords: null,
      locationId: null,
      locationLabel: null,
      watchEnabled: false,
      travelMode: false,
    });
    setShowPrompt(true);
  }, [persist, stopWatch]);

  const setBackgroundWatch = useCallback(
    (enabled: boolean) => {
      if (status !== "granted") return;
      persist({
        status,
        coords,
        locationId,
        locationLabel,
        watchEnabled: enabled,
        travelMode,
      });
    },
    [coords, locationId, locationLabel, persist, status, travelMode],
  );

  const setTravelModeEnabled = useCallback(
    (enabled: boolean) => {
      if (status !== "granted") return;
      persist({
        status,
        coords,
        locationId,
        locationLabel,
        watchEnabled: enabled ? true : watchEnabled,
        travelMode: enabled,
      });
    },
    [coords, locationId, locationLabel, persist, status, watchEnabled],
  );

  return {
    status,
    coords,
    locationId,
    locationLabel,
    error,
    showPrompt,
    setShowPrompt,
    watchEnabled,
    travelMode,
    requestCurrentLocation,
    chooseManual,
    skip,
    clearLocation,
    setBackgroundWatch,
    setTravelModeEnabled,
  };
}
