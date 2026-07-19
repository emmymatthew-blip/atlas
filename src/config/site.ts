function resolveAppUrl(raw?: string | null): string {
  const fallback = "http://localhost:3000";
  const value = (raw ?? "").trim();
  if (!value) return fallback;

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return fallback;
  }
}

export const siteConfig = {
  name: "Atlas",
  description:
    "Discover businesses, products, services, events, and opportunities in one place.",
  url: resolveAppUrl(process.env.NEXT_PUBLIC_APP_URL),
} as const;
