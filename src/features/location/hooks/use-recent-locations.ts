"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listRecentLocations,
  pushRecentLocation,
  type RecentLocation,
} from "@/features/location/lib/recent-locations";
import type { AtlasLocationValue } from "@/features/location/types/geo";

export function useRecentLocations() {
  const [recent, setRecent] = useState<RecentLocation[]>(listRecentLocations);

  const refreshRecent = useCallback(() => {
    setRecent(listRecentLocations());
  }, []);

  const pushRecent = useCallback((value: AtlasLocationValue) => {
    pushRecentLocation(value);
    setRecent(listRecentLocations());
  }, []);

  return { recent, refreshRecent, pushRecent };
}
