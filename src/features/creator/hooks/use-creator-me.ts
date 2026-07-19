"use client";

import { useEffect, useState } from "react";

/**
 * Lightweight hook for current creator session profile.
 */
export function useCreatorMe() {
  const [creator, setCreator] = useState<unknown | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/v1/creators/me")
      .then((r) => r.json())
      .then((payload) => {
        if (cancelled) return;
        setCreator(payload.success ? payload.data : null);
      })
      .catch(() => {
        if (!cancelled) setCreator(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { creator, loading };
}
