import { prisma } from "@/lib/prisma";
import { generateDiscoveryTags } from "@/features/ai/services/tagging-service";
import { scoreDiscoveryQuality } from "@/features/ai/services/quality-service";
import { assessDiscoveryModeration } from "@/features/ai/services/moderation-service";
import { upsertContentEmbedding } from "@/features/ai/services/embedding-service";

/**
 * Full discovery AI pipeline: tags → quality → moderation → embedding.
 * Safe to run in background; never throws to callers.
 */
export async function enrichDiscovery(discoveryId: string) {
  const discovery = await prisma.discovery.findFirst({
    where: { id: discoveryId, deletedAt: null },
    include: {
      media: true,
      category: true,
      business: { select: { verified: true, whatsapp: true } },
      _count: { select: { interactions: true } },
    },
  });

  if (!discovery) return null;

  const tags = await generateDiscoveryTags({
    title: discovery.title,
    description: discovery.description,
    categoryName: discovery.category?.name,
    type: discovery.type,
  });

  const qualityScore = scoreDiscoveryQuality({
    title: discovery.title,
    description: discovery.description,
    mediaCount: discovery.media.length,
    hasCategory: Boolean(discovery.categoryId),
    hasLocation: Boolean(discovery.locationId || discovery.placeId),
    hasWhatsApp: Boolean(discovery.whatsapp || discovery.business?.whatsapp),
    verifiedBusiness: Boolean(discovery.business?.verified),
    engagementCount: discovery._count.interactions,
  });

  const moderation = await assessDiscoveryModeration({
    discoveryId: discovery.id,
    title: discovery.title,
    description: discovery.description,
  });

  const enrichment = await prisma.discoveryEnrichment.upsert({
    where: { discoveryId: discovery.id },
    create: {
      discoveryId: discovery.id,
      tags: tags.tags,
      keywords: tags.keywords,
      relatedCategories: tags.relatedCategories,
      qualityScore,
      spamScore: moderation.spamScore,
      unsafeScore: moderation.unsafeScore,
      duplicateOfId: moderation.duplicateOfId,
      moderationFlags: moderation.moderationFlags,
      model: tags.model,
      processedAt: new Date(),
    },
    update: {
      tags: tags.tags,
      keywords: tags.keywords,
      relatedCategories: tags.relatedCategories,
      qualityScore,
      spamScore: moderation.spamScore,
      unsafeScore: moderation.unsafeScore,
      duplicateOfId: moderation.duplicateOfId,
      moderationFlags: moderation.moderationFlags,
      model: tags.model,
      processedAt: new Date(),
    },
  });

  await upsertContentEmbedding({
    discoveryId: discovery.id,
    title: discovery.title,
    description: discovery.description,
    categoryName: discovery.category?.name,
    tags: tags.tags,
    keywords: tags.keywords,
  });

  return enrichment;
}
