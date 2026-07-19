import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type GeoCacheType =
  | "autocomplete"
  | "place_details"
  | "reverse_geocode"
  | "nearby";

const memory = new Map<string, { expiresAt: number; payload: unknown }>();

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

export async function readGeoCache<T>(
  type: GeoCacheType,
  key: string,
): Promise<T | null> {
  const mem = memory.get(key);
  if (mem && mem.expiresAt > Date.now()) return mem.payload as T;

  try {
    const row = await prisma.geoCache.findUnique({ where: { cacheKey: key } });
    if (!row || row.expiresAt.getTime() <= Date.now()) return null;
    if (row.cacheType !== type) return null;
    memory.set(key, {
      expiresAt: row.expiresAt.getTime(),
      payload: row.payload,
    });
    return row.payload as T;
  } catch {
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
  memory.set(input.key, { expiresAt: expiresAt.getTime(), payload: input.payload });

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
