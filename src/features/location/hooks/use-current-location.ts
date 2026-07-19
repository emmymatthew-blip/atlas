"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getCityContext } from "@/features/location/lib/city-context";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";
import type { AtlasGeoSelection } from "@/features/location/types/geo";

export type PermissionUi =
  | "idle"
  | "prompt"
  | "granted"
  | "denied"
  | "unsupported";

export function useCurrentLocation(options?: {
  onResolved?: (
    selection: AtlasGeoSelection,
    meta?: { via?: string },
  ) => void;
  onLocated?: (origin: { lat: number; lng: number }) => void;
}) {
  const onResolvedRef = useRef(options?.onResolved);
  const onLocatedRef = useRef(options?.onLocated);
  onResolvedRef.current = options?.onResolved;
  onLocatedRef.current = options?.onLocated;

  const [locating, setLocating] = useState(false);
  const [permission, setPermission] = useState<PermissionUi>("idle");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [cityLabel, setCityLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctx = getCityContext();
    if (ctx?.latitude != null && ctx.longitude != null) {
      setCoords({ lat: ctx.latitude, lng: ctx.longitude });
      setCityLabel(ctx.city ?? ctx.label);
    }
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

  const requestCurrentLocation = useCallback(() => {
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
          onResolvedRef.current?.(
            payload.data.selection as AtlasGeoSelection,
            { via: "current" },
          );
          onLocatedRef.current?.(origin);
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
  }, []);

  return {
    locating,
    permission,
    setPermission,
    coords,
    setCoords,
    cityLabel,
    setCityLabel,
    error,
    setError,
    requestCurrentLocation,
  };
}
