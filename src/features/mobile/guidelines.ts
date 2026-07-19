/**
 * Mobile design system constants — shared by web PWA and future native apps.
 * Keep touch/motion values aligned across clients.
 */

export const MOBILE_TOUCH = {
  /** Minimum interactive target (Apple HIG / Material) */
  minTargetPx: 44,
  /** Comfortable spacing between adjacent targets */
  targetGapPx: 8,
  /** Bottom nav / CTA safe area padding */
  bottomSafePx: 16,
} as const;

export const MOBILE_NAV = {
  /** Primary surfaces for bottom tab pattern */
  tabs: ["discover", "search", "create", "activity", "profile"] as const,
  /** Prefer stack navigation for detail routes */
  detailPattern: "stack" as const,
} as const;

export const MOBILE_LOADING = {
  feedSkeletonCards: 2,
  /** Avoid layout shift — reserve media aspect */
  mediaAspect: "4 / 5",
  shimmerMs: 900,
} as const;

export const MOBILE_OFFLINE = {
  showBanner: true,
  cacheFeedItems: 24,
  cacheRecentSearches: 12,
  message: "You're offline. Showing cached discoveries when available.",
} as const;

export const MOBILE_MOTION = {
  /** Feed snap settle */
  feedSnapMs: 280,
  /** Card enter */
  cardEnterMs: 220,
  /** Prefer reduced motion when system requests it */
  respectReducedMotion: true,
} as const;
