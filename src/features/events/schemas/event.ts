import { z } from "zod";
import {
  MAX_MEDIA_ITEMS,
  uploadedMediaSchema,
} from "@/features/media/schemas";

/**
 * Events are Discoveries with type EVENT.
 * External registration links stay off-platform.
 */
export const EventCreateSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().min(10).max(5000),
    categoryId: z.string().uuid().optional().nullable(),
    locationId: z.string().uuid(),
    placeId: z.string().uuid().optional().nullable(),
    businessId: z.string().uuid().optional().nullable(),
    venue: z.string().trim().min(2).max(200),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date().optional().nullable(),
    organizer: z.string().trim().min(2).max(120),
    externalUrl: z
      .union([z.string().trim().url(), z.literal(""), z.null()])
      .optional()
      .transform((value) => (value === "" || value == null ? null : value)),
    whatsapp: z
      .string()
      .trim()
      .min(7)
      .max(20)
      .regex(/^\+?[0-9\s\-()]+$/)
      .optional()
      .nullable(),
    media: z.array(uploadedMediaSchema).min(1).max(MAX_MEDIA_ITEMS),
  })
  .superRefine((value, ctx) => {
    if (value.endsAt && value.endsAt < value.startsAt) {
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "End date must be after start date.",
      });
    }
  });

export type EventCreateInput = z.infer<typeof EventCreateSchema>;

export function eventToDiscoveryInput(input: EventCreateInput) {
  const endsAt = input.endsAt ?? null;
  return {
    type: "EVENT" as const,
    title: input.title,
    description: input.description,
    categoryId: input.categoryId ?? null,
    locationId: input.locationId,
    placeId: input.placeId ?? null,
    businessId: input.businessId ?? null,
    venue: input.venue,
    startsAt: input.startsAt,
    endsAt,
    organizer: input.organizer,
    externalUrl: input.externalUrl ?? null,
    whatsapp: input.whatsapp ?? null,
    currency: "NGN",
    price: null,
    /** Events leave the active feed after they end */
    expiresAt: endsAt,
    media: input.media,
    status: "PUBLISHED" as const,
    visibility: "PUBLIC" as const,
  };
}
