"use client";

import { useCallback, useEffect, useState } from "react";
import { trackGeoEvent } from "@/features/location/lib/geo-analytics";

export function useOfflineLocation() {
  const [isOffline, setIsOffline] = useState(false);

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

  return { isOffline };
}
