"use client";

import { useEffect } from "react";

/**
 * Warn before navigating away when the form is dirty.
 */
export function useUnsavedChanges(dirty: boolean, message?: string) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = message ?? "You have unsaved changes.";
      return event.returnValue;
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, message]);
}
