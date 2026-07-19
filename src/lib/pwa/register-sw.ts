"use client";

/**
 * Register the Atlas service worker (PWA Stage 1).
 * Safe no-op when unsupported or in development SSR.
 *
 * In development we actively unregister any prior SW — a leftover worker
 * intercepting navigations with Next.js HMR commonly causes /discover reload loops.
 */
export async function registerServiceWorker() {
  if (typeof window === "undefined") return null;
  if (!("serviceWorker" in navigator)) return null;

  const allowInDev = process.env.NEXT_PUBLIC_ENABLE_SW === "1";

  if (process.env.NODE_ENV === "development" && !allowInDev) {
    await clearServiceWorkersAndCaches();
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });
    return registration;
  } catch {
    return null;
  }
}

async function clearServiceWorkersAndCaches() {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
  } catch {
    // ignore
  }

  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("atlas-"))
          .map((key) => caches.delete(key)),
      );
    }
  } catch {
    // ignore
  }
}

export function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari
    Boolean(
      (navigator as Navigator & { standalone?: boolean }).standalone,
    )
  );
}
