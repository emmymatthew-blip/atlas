import { z } from "zod";

/**
 * Environment validation foundation.
 * Call when server paths require configured credentials.
 */

const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1).optional(),
});

export type AtlasEnv = z.infer<typeof envSchema>;

export function getEnv(): AtlasEnv {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
  });

  if (!parsed.success) {
    throw new Error(`Invalid environment: ${parsed.error.message}`);
  }

  const data = parsed.data;
  const hasSupabaseUrl = Boolean(
    data.SUPABASE_URL ?? data.NEXT_PUBLIC_SUPABASE_URL,
  );
  const hasAnonKey = Boolean(
    data.SUPABASE_ANON_KEY ?? data.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  if (!hasSupabaseUrl || !hasAnonKey) {
    throw new Error(
      "Missing SUPABASE_URL / SUPABASE_ANON_KEY (or NEXT_PUBLIC_ mirrors).",
    );
  }

  return data;
}
