"use client";

import { useCallback, useState } from "react";
import type { AssistantResponse } from "@/features/ai/types/ai";

export function useAssistant() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssistantResponse | null>(null);

  const ask = useCallback(async (message: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Assistant unavailable");
      }
      setResult(payload.data as AssistantResponse);
      return payload.data as AssistantResponse;
    } catch (err) {
      const messageText =
        err instanceof Error ? err.message : "Assistant unavailable";
      setError(messageText);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { ask, loading, error, result, setResult };
}
