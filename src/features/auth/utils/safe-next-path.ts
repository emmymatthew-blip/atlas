/**
 * Only allow same-origin relative redirects after login/register.
 */
export function safeNextPath(
  next: string | null | undefined,
  fallback = "/discover",
) {
  if (!next) return fallback;
  if (!next.startsWith("/")) return fallback;
  if (next.startsWith("//")) return fallback;
  if (next.includes("\\")) return fallback;
  if (next.includes("://")) return fallback;
  if (
    next.startsWith("/login") ||
    next.startsWith("/register") ||
    next.startsWith("/api")
  ) {
    return fallback;
  }
  return next;
}
