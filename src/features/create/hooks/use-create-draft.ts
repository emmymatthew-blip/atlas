"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearCreateDraft,
  formatDraftTimestamp,
  loadCreateDraft,
  saveCreateDraft,
} from "@/features/create/lib/draft-storage";
import type { CreateContentType } from "@/features/create/lib/types";

type UseCreateDraftOptions<T> = {
  contentType: CreateContentType;
  scope?: string;
  getData: () => T;
  applyData: (data: T) => void;
  /** Change this when form fields update to trigger autosave. */
  watchKey: string | number;
  debounceMs?: number;
  disabled?: boolean;
};

export function useCreateDraft<T>({
  contentType,
  scope,
  getData,
  applyData,
  watchKey,
  debounceMs = 900,
  disabled = false,
}: UseCreateDraftOptions<T>) {
  const [draftUpdatedAt, setDraftUpdatedAt] = useState<number | null>(null);
  const [hasRestorableDraft, setHasRestorableDraft] = useState(false);
  const getDataRef = useRef(getData);
  const applyDataRef = useRef(applyData);
  getDataRef.current = getData;
  applyDataRef.current = applyData;
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const existing = loadCreateDraft<T>(contentType, scope);
    if (existing) {
      setHasRestorableDraft(true);
      setDraftUpdatedAt(existing.updatedAt);
    }
  }, [contentType, scope]);

  const persist = useCallback(() => {
    if (disabled) return;
    const envelope = saveCreateDraft(
      contentType,
      getDataRef.current(),
      scope,
    );
    setDraftUpdatedAt(envelope.updatedAt);
    setHasRestorableDraft(true);
  }, [contentType, scope, disabled]);

  useEffect(() => {
    if (disabled || !hydrated.current) return;
    const handle = window.setTimeout(() => persist(), debounceMs);
    return () => window.clearTimeout(handle);
  }, [persist, debounceMs, disabled, watchKey]);

  const restoreDraft = useCallback(() => {
    const existing = loadCreateDraft<T>(contentType, scope);
    if (!existing) return false;
    applyDataRef.current(existing.data);
    setDraftUpdatedAt(existing.updatedAt);
    return true;
  }, [contentType, scope]);

  const clearDraft = useCallback(() => {
    clearCreateDraft(contentType, scope);
    setHasRestorableDraft(false);
    setDraftUpdatedAt(null);
  }, [contentType, scope]);

  return {
    draftUpdatedAt,
    draftLabel: draftUpdatedAt
      ? formatDraftTimestamp(draftUpdatedAt)
      : null,
    hasRestorableDraft,
    restoreDraft,
    clearDraft,
    persistDraft: persist,
  };
}
