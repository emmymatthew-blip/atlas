import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getPgPool } from "@/lib/pg-pool";

/** Bump when Prisma models change so HMR doesn't keep a stale singleton. */
const PRISMA_CLIENT_VERSION = "geo-platform-v2";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaClientVersion?: string;
};

function createPrismaClient() {
  const adapter = new PrismaPg(getPgPool());
  return new PrismaClient({ adapter });
}

function isUsableClient(client: PrismaClient | undefined): client is PrismaClient {
  if (!client) return false;
  // Stale globals after `prisma generate` lack new delegates (e.g. quoteRequest).
  return typeof (client as { quoteRequest?: { findMany?: unknown } }).quoteRequest
    ?.findMany === "function";
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;
  const versionOk = globalForPrisma.prismaClientVersion === PRISMA_CLIENT_VERSION;

  if (versionOk && isUsableClient(cached)) {
    return cached;
  }

  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaClientVersion = PRISMA_CLIENT_VERSION;
  }
  return client;
}

export const prisma = getPrismaClient();
