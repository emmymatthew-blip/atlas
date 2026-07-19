/**
 * Upsert the universal category tree without clearing other seed data.
 *
 * Run: npx tsx scripts/seed-categories.ts
 */
import "dotenv/config";
import { readFileSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { seedCategoryTree } from "../prisma/seeds/categories";

async function main() {
  if (existsSync(".env.local")) {
    for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match) process.env[match[1]!] = match[2];
    }
  }

  const raw = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL missing");
  const url = raw
    .replace(/[?&]sslmode=[^&]*/gi, "")
    .replace(/[?&]uselibpqcompat=[^&]*/gi, "")
    .replace(/[?&]pgbouncer=[^&]*/gi, "")
    .replace(/\?&/g, "?")
    .replace(/[?&]$/g, "");

  const client = new pg.Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 30_000,
  });

  console.log("Connecting…");
  await client.connect();
  await client.query("SET statement_timeout = '180s'");
  console.log("Seeding category tree…");
  const started = Date.now();
  const map = await seedCategoryTree(client, randomUUID);
  console.log(`Done: ${map.size} categories in ${Date.now() - started}ms`);
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
