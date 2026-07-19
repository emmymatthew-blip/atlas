import { prisma } from "@/lib/prisma";
import type { InteractionType } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

export async function trackFeedInteraction(input: {
  userId: string;
  discoveryId: string;
  type: Extract<
    InteractionType,
    "VIEW" | "SAVE" | "SHARE" | "WHATSAPP_CONTACT" | "CLICK"
  >;
  metadata?: Prisma.InputJsonValue;
}) {
  return prisma.interaction.create({
    data: {
      userId: input.userId,
      discoveryId: input.discoveryId,
      type: input.type,
      metadata: input.metadata,
    },
  });
}
