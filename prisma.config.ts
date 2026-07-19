import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Use DIRECT_URL for migrations (Supabase session/direct connection).
    // Fall back to DATABASE_URL for local development.
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
