/**
 * Shared client helpers for POST /api/v1/auth forms.
 */

import { extractAuthErrorMessage } from "@/features/auth/utils/auth-errors";

export async function readAuthPayload(response: Response) {
  const text = await response.text();
  if (!text.trim()) {
    return {
      ok: false as const,
      payload: null,
      message: "Server returned an empty response. Please try again.",
    };
  }

  try {
    const payload = JSON.parse(text) as Record<string, unknown>;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return {
        ok: false as const,
        payload: null,
        message: "Unexpected server response. Please try again.",
      };
    }
    if (!("success" in payload)) {
      return {
        ok: false as const,
        payload,
        message: "Unexpected server response. Please try again.",
      };
    }
    return { ok: true as const, payload, message: null };
  } catch {
    return {
      ok: false as const,
      payload: null,
      message: "Server returned invalid JSON. Please try again.",
    };
  }
}

export type AuthApiData = {
  emailConfirmationRequired?: boolean;
  sessionEstablished?: boolean;
  userId?: string;
};

export async function postAuthAction(body: Record<string, unknown>) {
  const response = await fetch("/api/v1/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const parsed = await readAuthPayload(response);
  if (!parsed.ok) {
    return {
      ok: false as const,
      message:
        typeof parsed.message === "string" && parsed.message.trim()
          ? parsed.message
          : "Authentication failed.",
      data: null,
      response,
    };
  }

  const payload = parsed.payload;
  if (!response.ok || payload.success !== true) {
    return {
      ok: false as const,
      message: extractAuthErrorMessage(payload, "Authentication failed."),
      data: null,
      response,
    };
  }

  return {
    ok: true as const,
    message: null,
    data: (payload.data ?? null) as AuthApiData | null,
    response,
  };
}
