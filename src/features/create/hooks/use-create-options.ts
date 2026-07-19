"use client";

import { useEffect, useMemo, useState } from "react";
import type { CreateBusinessOption } from "@/features/create/lib/types";

type CategoryOption = { id: string; name: string };

/**
 * Shared bootstrap for create wizards (categories, businesses, current user).
 */
export function useCreateOptions() {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [businesses, setBusinesses] = useState<CreateBusinessOption[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      fetch("/api/v1/meta/create-options").then((r) => r.json()),
      fetch("/api/v1/me")
        .then((r) => r.json())
        .catch(() => null),
    ]).then(([options, me]) => {
      if (cancelled) return;
      if (options.success) {
        setCategories(options.data.categories ?? []);
        setBusinesses(options.data.businesses ?? []);
      }
      if (me?.success && me.data?.id) setCurrentUserId(me.data.id);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const ownedBusinesses = useMemo(
    () => businesses.filter((b) => b.ownerId === currentUserId),
    [businesses, currentUserId],
  );

  return {
    categories,
    businesses,
    ownedBusinesses,
    currentUserId,
    loading,
  };
}
