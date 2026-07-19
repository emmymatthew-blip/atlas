import { prisma } from "@/lib/prisma";
import { fail, ok, type ServiceResult } from "@/services";
import { collaborationInterestSchema } from "@/features/creator/schemas/creator";
import { requireActiveCreator } from "@/features/creator/services/creator-service";

/**
 * Business + creator collaboration foundation (no payments).
 */
export async function expressCollaborationInterest(
  creatorId: string,
  raw: unknown,
) {
  await requireActiveCreator(creatorId);
  const input = collaborationInterestSchema.parse(raw);

  const business = await prisma.business.findFirst({
    where: { id: input.businessId, deletedAt: null },
  });
  if (!business) return fail("Business not found", "NOT_FOUND");

  const row = await prisma.creatorCollaboration.create({
    data: {
      creatorId,
      businessId: input.businessId,
      discoveryId: input.discoveryId ?? null,
      notes: input.notes ?? null,
      status: "INTEREST",
    },
  });

  return ok(row);
}

export async function listCreatorCollaborations(creatorId: string) {
  await requireActiveCreator(creatorId);
  return prisma.creatorCollaboration.findMany({
    where: { creatorId },
    include: {
      business: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function listBusinessCollaborationInterest(
  ownerId: string,
  businessId: string,
): Promise<ServiceResult<unknown>> {
  const business = await prisma.business.findFirst({
    where: { id: businessId, ownerId, deletedAt: null },
  });
  if (!business) return fail("Business not found", "NOT_FOUND");

  const rows = await prisma.creatorCollaboration.findMany({
    where: { businessId },
    include: {
      creator: {
        select: {
          id: true,
          username: true,
          profile: {
            select: {
              displayName: true,
              reputationScore: true,
              localExpert: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return ok(rows);
}
