import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

type CookieToSet = {
  name: string;
  value: string;
  options?: Record<string, unknown>;
};

/**
 * Supabase client for Route Handlers that mirrors auth cookies onto the
 * JSON response (required so signup/signin sessions stick in App Router).
 */
export async function createRouteHandlerSupabase() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase is not configured. Set real SUPABASE_URL / SUPABASE_ANON_KEY (not placeholders).",
    );
  }

  const cookieStore = await cookies();
  const pendingCookies: CookieToSet[] = [];

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach((cookie) => {
          pendingCookies.push(cookie);
          try {
            cookieStore.set(cookie.name, cookie.value, cookie.options);
          } catch {
            // Ignore read-only cookie stores; response cookies still applied below.
          }
        });
      },
    },
  });

  function json(data: unknown, init?: { status?: number }) {
    const body = JSON.stringify(
      data ?? {
        success: false,
        error: { message: "Empty auth response", code: "EMPTY_RESPONSE" },
      },
    );

    const response = new NextResponse(body, {
      status: init?.status ?? 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
      },
    });

    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options as never);
    });

    return response;
  }

  return { supabase, json };
}
