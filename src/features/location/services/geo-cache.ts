import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type GeoCacheType =
  | "autocomplete"
  | "place_details"
  | "reverse_geocode"
  | "nearby";

const memory = new Map<string, { expiresAt: number; payload: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

type CacheMetrics = {
  memoryHits: number;
  dbHits: number;
  misses: number;
  writes: number;
  dedupeHits: number;
};

const metrics: CacheMetrics = {
  memoryHits: 0,
  dbHits: 0,
  misses: 0,
  writes: 0,
  dedupeHits: 0,
};

function ttlMs() {
  const hours = Number(process.env.GEO_CACHE_TTL_HOURS ?? "6");
  const safe = Number.isFinite(hours) && hours > 0 ? hours : 6;
  return safe * 60 * 60 * 1000;
}

export function geoCacheKey(
  type: GeoCacheType,
  parts: Array<string | number | null | undefined>,
) {
  const raw = [type, ...parts.map((p) => String(p ?? "").trim().toLowerCase())]
    .join("|")
    .slice(0, 500);
  return createHash("sha256").update(raw).digest("hex");
}

export function getGeoCacheMetrics(): Readonly<CacheMetrics> {
  return { ...metrics };
}

export function resetGeoCacheMetrics() {
  metrics.memoryHits = 0;
  metrics.dbHits = 0;
  metrics.misses = 0;
  metrics.writes = 0;
  metrics.dedupeHits = 0;
}

/** Drop memory entry; DB row expires via TTL (optional hard delete). */
export async function invalidateGeoCache(key: string, hard = false) {
  memory.delete(key);
  if (!hard) return;
  try {
    await prisma.geoCache.delete({ where: { cacheKey: key } });
  } catch {
    // ignore
  }
}

/**
 * Deduplicate concurrent identical geo requests (e.g. double autocomplete).
 */
export async function dedupeGeoRequest<T>(
  key: string,
  factory: () => Promise<T>,
): Promise<T> {
  const existing = inflight.get(key);
  if (existing) {
    metrics.dedupeHits += 1;
    return existing as Promise<T>;
  }
  const promise = factory().finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, promise);
  return promise;
}

/**
 * Read cache. When `allowStale` is true, expired DB rows may be returned
 * once while a refresh is expected by the caller (SWR helper).
 */
export async function readGeoCache<T>(
  type: GeoCacheType,
  key: string,
  options?: { allowStale?: boolean },
): Promise<T | null> {
  const mem = memory.get(key);
  if (mem && mem.expiresAt > Date.now()) {
    metrics.memoryHits += 1;
    return mem.payload as T;
  }

  try {
    const row = await prisma.geoCache.findUnique({ where: { cacheKey: key } });
    if (!row || row.cacheType !== type) {
      metrics.misses += 1;
      return null;
    }

    const expired = row.expiresAt.getTime() <= Date.now();
    if (expired && !options?.allowStale) {
      metrics.misses += 1;
      return null;
    }

    metrics.dbHits += 1;
    if (!expired) {
      memory.set(key, {
        expiresAt: row.expiresAt.getTime(),
        payload: row.payload,
      });
    }
    return row.payload as T;
  } catch {
    metrics.misses += 1;
    return null;
  }
}

export async function writeGeoCache(input: {
  type: GeoCacheType;
  key: string;
  query?: string | null;
  provider?: string | null;
  payload: unknown;
  ttlMs?: number;
}) {
  const expiresAt = new Date(Date.now() + (input.ttlMs ?? ttlMs()));
  memory.set(input.key, {
    expiresAt: expiresAt.getTime(),
    payload: input.payload,
  });
  metrics.writes += 1;

  try {
    await prisma.geoCache.upsert({
      where: { cacheKey: input.key },
      create: {
        cacheKey: input.key,
        cacheType: input.type,
        query: input.query?.trim().slice(0, 200) ?? null,
        provider: input.provider ?? null,
        payload: input.payload as Prisma.InputJsonValue,
        expiresAt,
      },
      update: {
        cacheType: input.type,
        query: input.query?.trim().slice(0, 200) ?? null,
        provider: input.provider ?? null,
        payload: input.payload as Prisma.InputJsonValue,
        expiresAt,
      },
    });
  } catch {
    // ignore cache write failures during rollout
  }
}
