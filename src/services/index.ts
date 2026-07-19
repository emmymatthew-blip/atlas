/**
 * Shared service layer foundation.
 *
 * Services contain business logic and call Prisma / Supabase.
 * UI components must not access the database directly.
 *
 * Flow:
 *   Component → Hook → Service → API → Database
 *
 * Feature-owned services live in features/<name>/services.
 * Cross-feature orchestration lives here.
 */

export type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

export function ok<T>(data: T): ServiceResult<T> {
  return { success: true, data };
}

export function fail(
  error: string,
  code?: string,
): ServiceResult<never> {
  return { success: false, error, code };
}

/** Normalize service failures for JSON API clients that expect `error.message`. */
export function toApiResult<T>(result: ServiceResult<T>) {
  if (result.success) {
    return { success: true as const, data: result.data };
  }
  return {
    success: false as const,
    error: { message: result.error, code: result.code },
  };
}

/** Read error text from either `{ error: string }` or `{ error: { message } }`. */
export function getApiErrorMessage(
  payload: unknown,
  fallback = "Request failed",
): string {
  if (!payload || typeof payload !== "object") return fallback;
  const error = (payload as { error?: unknown }).error;
  if (typeof error === "string" && error.trim()) return error;
  if (error && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
}

