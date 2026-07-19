import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/config";

function getServiceRoleKey() {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
}

function isServiceRoleConfigured() {
  const key = getServiceRoleKey();
  if (!key) return false;
  if (key === "your-service-role-key") return false;
  return true;
}

/**
 * Service-role client for trusted server-only operations.
 * Never import into client components.
 */
export function createAdminClient() {
  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    throw new Error(
      "Supabase admin is not configured. Set real SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return createClient(getSupabaseUrl(), getServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
