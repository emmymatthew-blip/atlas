/**
 * Shared Supabase env helpers.
 * Treats documented placeholders as "not configured" so local UI can run
 * without hammering a fake project URL (which can churn cookies / refresh).
 */

const PLACEHOLDER_HOST = "your-project.supabase.co";
const PLACEHOLDER_KEY_MARKERS = ["your-anon-key", "your-service-role-key"];

export function getSupabaseUrl() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? ""
  ).trim();
}

export function getSupabaseAnonKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_ANON_KEY ??
    ""
  ).trim();
}

export function isSupabaseConfigured() {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) return false;
  if (url.includes(PLACEHOLDER_HOST)) return false;
  if (PLACEHOLDER_KEY_MARKERS.some((marker) => anonKey === marker)) return false;

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
