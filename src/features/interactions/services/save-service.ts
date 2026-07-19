import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { InteractionType, SavedTargetType } from "@/generated/prisma/client";
import { fail, ok, type ServiceResult } from "@/services";

export async function recordSignal(input: {
  userId: string;
  discoveryId: string;
  type: InteractionType;
  metadata?: Record<string, unknown>;
}) {
  return prisma.interaction.create({
    data: {
      userId: input.userId,
      discoveryId: input.discoveryId,
      type: input.type,
      metadata: (input.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
    },
  });
}

/**
 * Toggle save for a discovery or business.
 * Discovery saves also emit a SAVE learning signal.
 */
export async function toggleSave(input: {
  userId: string;
  targetType: SavedTargetType;
  targetId: string;
}): Promise<ServiceResult<{ saved: boolean }>> {
  const existing = await prisma.savedItem.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: input.userId,
        targetType: input.targetType,
        targetId: input.targetId,
      },
    },
  });

  if (existing) {
    await prisma.savedItem.delete({ where: { id: existing.id } });
    return ok({ saved: false });
  }

  await prisma.savedItem.create({
    data: {
      userId: input.userId,
      targetType: input.targetType,
      targetId: input.targetId,
    },
  });

  if (input.targetType === "DISCOVERY") {
    await recordSignal({
      userId: input.userId,
      discoveryId: input.targetId,
      type: "SAVE",
    });
  }

  return ok({ saved: true });
}

export async function isSaved(input: {
  userId: string;
  targetType: SavedTargetType;
  targetId: string;
}) {
  const row = await prisma.savedItem.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: input.userId,
        targetType: input.targetType,
        targetId: input.targetId,
      },
    },
    select: { id: true },
  });
  return Boolean(row);
}

export async function listSavedItems(userId: string, limit = 40) {
  return prisma.savedItem.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function listRecentSavesWithDiscoveries(userId: string, limit = 12) {
  const saves = await prisma.savedItem.findMany({
    where: { userId, targetType: "DISCOVERY" },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  const ids = saves.map((s) => s.targetId);
  const discoveries = await prisma.discovery.findMany({
    where: { id: { in: ids }, deletedAt: null },
    include: {
      media: { orderBy: { sortOrder: "asc" }, take: 1 },
      business: true,
      category: true,
      location: true,
    },
  });
  const byId = new Map(discoveries.map((d) => [d.id, d]));
  return saves
    .map((save) => ({
      save,
      discovery: byId.get(save.targetId) ?? null,
    }))
    .filter((row) => row.discovery);
}
