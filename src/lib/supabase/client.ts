import { createBrowserClient } from "@supabase/ssr";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

/**
 * Browser Supabase client.
 * Auth sessions are owned by Supabase Auth — never store credentials in app tables.
 */
export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Set real SUPABASE_URL / SUPABASE_ANON_KEY (not placeholders).",
    );
  }

  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}
