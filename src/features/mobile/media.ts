/**
 * Adaptive media helpers for mobile / low-bandwidth clients.
 */

export type ConnectionHint = "fast" | "slow" | "save-data" | "unknown";

export function getConnectionHint(): ConnectionHint {
  if (typeof navigator === "undefined") return "unknown";

  const nav = navigator as Navigator & {
    connection?: {
      saveData?: boolean;
      effectiveType?: string;
    };
  };

  if (nav.connection?.saveData) return "save-data";
  const type = nav.connection?.effectiveType;
  if (type === "slow-2g" || type === "2g" || type === "3g") return "slow";
  if (type === "4g") return "fast";
  return "unknown";
}

/** Prefer thumbnails on slow / save-data connections. */
export function pickMediaUrl(input: {
  url: string;
  thumbnailUrl?: string | null;
  hint?: ConnectionHint;
}) {
  const hint = input.hint ?? getConnectionHint();
  if (
    (hint === "slow" || hint === "save-data") &&
    input.thumbnailUrl
  ) {
    return input.thumbnailUrl;
  }
  return input.url;
}

/** Smaller first-page size when bandwidth is constrained. */
export function feedPageLimit(hint?: ConnectionHint) {
  const resolved = hint ?? getConnectionHint();
  if (resolved === "save-data" || resolved === "slow") return 4;
  return 8;
}
