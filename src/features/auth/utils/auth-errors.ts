/**
 * Map Supabase / network auth failures to clear user-facing copy.
 */

export function formatAuthError(
  message: string | null | undefined,
  fallback = "Authentication failed.",
): string {
  const raw = (message ?? "").trim();
  if (!raw) return fallback;

  const lower = raw.toLowerCase();

  if (
    lower.includes("invalid login credentials") ||
    lower.includes("invalid credentials")
  ) {
    return "Invalid email or password.";
  }

  if (
    lower.includes("user already registered") ||
    lower.includes("already been registered") ||
    lower.includes("email address is already registered")
  ) {
    return "An account with this email already exists. Sign in instead.";
  }

  if (
    lower.includes("email not confirmed") ||
    lower.includes("email_not_confirmed")
  ) {
    return "Confirm your email before signing in. Check your inbox for a verification link.";
  }

  if (lower.includes("signup is disabled")) {
    return "New registrations are temporarily disabled.";
  }

  if (lower.includes("is invalid") && lower.includes("email")) {
    return "Enter a valid email address.";
  }

  if (
    lower.includes("password should be") ||
    lower.includes("password is too weak") ||
    lower.includes("weak password")
  ) {
    return "Password is too weak. Use at least 8 characters.";
  }

  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts. Wait a moment and try again.";
  }

  if (
    lower.includes("fetch failed") ||
    lower.includes("network") ||
    lower.includes("failed to fetch")
  ) {
    return "Network error. Check your connection and try again.";
  }

  if (lower.includes("supabase is not configured")) {
    return "Authentication is not configured. Set real Supabase credentials in .env / .env.local.";
  }

  return raw;
}

/** Normalize API / service failure payloads for the client. */
export function extractAuthErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") return fallback;

  const error = (payload as { error?: unknown }).error;
  if (typeof error === "string" && error.trim()) {
    return formatAuthError(error, fallback);
  }
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return formatAuthError((error as { message: string }).message, fallback);
  }

  return fallback;
}

export function toAuthApiError(
  message: string,
  code?: string,
): { success: false; error: { message: string; code?: string } } {
  return {
    success: false,
    error: {
      message: formatAuthError(message),
      code,
    },
  };
}
