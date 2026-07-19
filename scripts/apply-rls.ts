#!/usr/bin/env tsx
/**
 * Apply Supabase RLS policies from prisma/sql/rls_policies.sql
 *
 * Requires DATABASE_URL / DIRECT_URL pointing at Supabase Postgres (auth schema present).
 */

import "dotenv/config";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    if (!process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  }
}

function cleanConnectionString(url: string) {
  return url
    .replace(/[?&]sslmode=[^&]*/gi, "")
    .replace(/[?&]uselibpqcompat=[^&]*/gi, "")
    .replace(/[?&]pgbouncer=[^&]*/gi, "")
    .replace(/\?&/g, "?")
    .replace(/[?&]$/g, "");
}

async function main() {
  loadEnvLocal();

  const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL or DIRECT_URL is required.");
  }

  const sqlPath = resolve(process.cwd(), "prisma/sql/rls_policies.sql");
  const sql = readFileSync(sqlPath, "utf8");

  const client = new pg.Client({
    connectionString: cleanConnectionString(url),
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();

  try {
    // Make re-apply safer: drop known policies before recreate (ignore missing).
    await client.query(`
      DO $$
      DECLARE r record;
      BEGIN
        FOR r IN
          SELECT policyname, tablename
          FROM pg_policies
          WHERE schemaname = 'public'
        LOOP
          EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
        END LOOP;
      END $$;
    `);

    await client.query(sql);

    const trigger = await client.query(`
      SELECT tgname
      FROM pg_trigger
      WHERE tgname = 'on_auth_user_created'
      LIMIT 1
    `);

    console.log("RLS policies applied successfully.");
    console.log(
      "Auth sync trigger:",
      trigger.rowCount ? "on_auth_user_created present" : "MISSING",
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Failed to apply RLS policies:", error);
  process.exit(1);
});
