"use client";

import { useCallback, useState } from "react";
import {
  listSavedLocations,
  setSavedLocation,
  type SavedLocation,
  type SavedLocationSlot,
} from "@/features/location/lib/saved-locations";
import type { AtlasLocationValue } from "@/features/location/types/geo";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";

export function useSavedLocations() {
  const [saved, setSaved] = useState<SavedLocation[]>(listSavedLocations);

  const refreshSaved = useCallback(() => {
    setSaved(listSavedLocations());
  }, []);

  const saveAs = useCallback(
    (slot: SavedLocationSlot, value: AtlasLocationValue) => {
      setSavedLocation(slot, value);
      setSaved(listSavedLocations());
      trackGeoEvent("geo_saved_selected", {
        location_id: value.locationId,
        source: slot,
      });
    },
    [],
  );

  return { saved, refreshSaved, saveAs };
}
