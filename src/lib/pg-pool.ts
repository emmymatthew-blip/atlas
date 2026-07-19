import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
  atlasPgPool: Pool | undefined;
};

function poolConfigFromDatabaseUrl(connectionString: string) {
  const cleaned = connectionString
    .replace(/[?&]sslmode=[^&]*/gi, "")
    .replace(/[?&]uselibpqcompat=[^&]*/gi, "")
    .replace(/[?&]pgbouncer=[^&]*/gi, "")
    .replace(/\?&/g, "?")
    .replace(/[?&]$/g, "");

  return {
    connectionString: cleaned,
    ssl: { rejectUnauthorized: false },
    max: 10,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
  } satisfies ConstructorParameters<typeof Pool>[0];
}

/** Shared pg Pool for fast auth/DB helpers (Supabase pooler-safe TLS). */
export function getPgPool() {
  if (globalForPg.atlasPgPool) return globalForPg.atlasPgPool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set.");
  }

  globalForPg.atlasPgPool = new Pool(poolConfigFromDatabaseUrl(connectionString));
  return globalForPg.atlasPgPool;
}
