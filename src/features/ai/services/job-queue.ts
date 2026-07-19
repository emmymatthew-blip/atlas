import { prisma } from "@/lib/prisma";
import type { AiJobType, Prisma } from "@/generated/prisma/client";
import { enrichDiscovery } from "@/features/ai/services/enrichment-pipeline";
import { refreshUserPreferenceEmbedding } from "@/features/ai/services/preference-service";

/**
 * Enqueue AI work without blocking the request path.
 */
export async function enqueueAiJob(input: {
  type: AiJobType;
  payload: Record<string, unknown>;
  runAfter?: Date;
}) {
  return prisma.aiJob.create({
    data: {
      type: input.type,
      payload: input.payload as Prisma.InputJsonValue,
      runAfter: input.runAfter ?? new Date(),
    },
  });
}

export async function enqueueDiscoveryEnrichment(discoveryId: string) {
  const job = await enqueueAiJob({
    type: "ENRICH_DISCOVERY",
    payload: { discoveryId },
  });
  // Fire-and-forget processing — failures must not affect users.
  void processAiJobs(3).catch(() => undefined);
  return job;
}

export async function enqueueUserEmbedding(userId: string) {
  const job = await enqueueAiJob({
    type: "EMBED_USER",
    payload: { userId },
  });
  void processAiJobs(2).catch(() => undefined);
  return job;
}

async function processOneJob(jobId: string) {
  const job = await prisma.aiJob.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "PROCESSING") return;

  const payload = job.payload as { discoveryId?: string; userId?: string };

  try {
    if (job.type === "ENRICH_DISCOVERY" && payload.discoveryId) {
      await enrichDiscovery(payload.discoveryId);
    } else if (job.type === "EMBED_USER" && payload.userId) {
      await refreshUserPreferenceEmbedding(payload.userId);
    } else if (job.type === "MODERATE_DISCOVERY" && payload.discoveryId) {
      await enrichDiscovery(payload.discoveryId);
    }

    await prisma.aiJob.update({
      where: { id: job.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        lastError: null,
      },
    });
  } catch (error) {
    await prisma.aiJob.update({
      where: { id: job.id },
      data: {
        status: job.attempts >= 5 ? "FAILED" : "PENDING",
        lastError: error instanceof Error ? error.message : "AI job failed",
        runAfter: new Date(Date.now() + Math.min(job.attempts, 5) * 30_000),
      },
    });
  }
}

/**
 * Claim and process a small batch of pending AI jobs.
 */
export async function processAiJobs(limit = 5) {
  const pending = await prisma.aiJob.findMany({
    where: {
      status: "PENDING",
      runAfter: { lte: new Date() },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  for (const job of pending) {
    const claimed = await prisma.aiJob.updateMany({
      where: { id: job.id, status: "PENDING" },
      data: {
        status: "PROCESSING",
        attempts: { increment: 1 },
      },
    });
    if (claimed.count === 0) continue;
    await processOneJob(job.id);
  }

  return { processed: pending.length };
}
