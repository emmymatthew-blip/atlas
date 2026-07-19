"use client";

import { useCallback, useEffect, useState } from "react";
import type { BusinessWithRelations } from "@/features/business/types";

export function useBusinesses() {
  const [businesses, setBusinesses] = useState<BusinessWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/businesses");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Failed to load");
      }
      setBusinesses(payload.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { businesses, loading, error, refresh };
}
