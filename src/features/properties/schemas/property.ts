import { z } from "zod";
import {
  MAX_MEDIA_ITEMS,
  uploadedMediaSchema,
} from "@/features/media/schemas";

const contactSchema = z
  .string()
  .trim()
  .min(7)
  .max(20)
  .regex(/^\+?[0-9\s\-()]+$/);

/**
 * Properties are Discoveries with type PROPERTY.
 * Atlas discovers places to live/work — not a full real-estate portal.
 */
export const PropertyCreateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(5000),
  propertyType: z.enum([
    "APARTMENT",
    "HOUSE",
    "OFFICE",
    "LAND",
    "SHORT_LET",
  ]),
  listingType: z.enum(["FOR_SALE", "FOR_RENT", "SHORT_LET"]).default("FOR_RENT"),
  price: z.coerce.number().nonnegative().max(1_000_000_000),
  currency: z.string().trim().length(3).default("NGN"),
  bedrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  features: z.string().trim().max(2000).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  locationId: z.string().uuid(),
  placeId: z.string().uuid().optional().nullable(),
  businessId: z.string().uuid().optional().nullable(),
  availability: z
    .enum(["AVAILABLE", "RESERVED", "SOLD", "UNAVAILABLE"])
    .default("AVAILABLE"),
  whatsapp: contactSchema,
  expiresAt: z.coerce.date().optional().nullable(),
  media: z.array(uploadedMediaSchema).min(1).max(MAX_MEDIA_ITEMS),
});

export type PropertyCreateInput = z.infer<typeof PropertyCreateSchema>;

export function propertyToDiscoveryInput(input: PropertyCreateInput) {
  return {
    type: "PROPERTY" as const,
    title: input.title,
    description: input.description,
    categoryId: input.categoryId ?? null,
    locationId: input.locationId,
    placeId: input.placeId ?? null,
    businessId: input.businessId ?? null,
    propertyType: input.propertyType,
    listingType: input.listingType,
    price: input.price,
    currency: input.currency,
    bedrooms: input.bedrooms ?? null,
    bathrooms: input.bathrooms ?? null,
    features: input.features ?? null,
    availability: input.availability,
    whatsapp: input.whatsapp,
    expiresAt: input.expiresAt ?? null,
    media: input.media,
    status: "PUBLISHED" as const,
    visibility: "PUBLIC" as const,
  };
}
