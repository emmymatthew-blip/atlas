"use client";

import { useCallback, useState } from "react";

export function usePlans(businessId: string | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setPlan = useCallback(
    async (plan: "FREE" | "BUSINESS_PRO" | "ENTERPRISE") => {
      if (!businessId) return null;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/v1/businesses/${businessId}/growth-tools`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "set_plan", plan }),
          },
        );
        const payload = await response.json();
        if (!response.ok || !payload.success) {
          throw new Error(payload?.error?.message ?? "Could not update plan");
        }
        return payload.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [businessId],
  );

  return { setPlan, loading, error };
}
