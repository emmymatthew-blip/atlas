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
 * Product listings are Discoveries (PRODUCT or DEAL).
 * Atlas discovers — WhatsApp handles contact/transaction.
 */
export const ProductCreateSchema = z
  .object({
    listingKind: z
      .enum(["NEW_PRODUCT", "USED_ITEM", "DEAL", "PROMOTION"])
      .default("NEW_PRODUCT"),
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().min(10).max(5000),
    categoryId: z.string().uuid(),
    locationId: z.string().uuid(),
    placeId: z.string().uuid().optional().nullable(),
    businessId: z.string().uuid().optional().nullable(),
    price: z.coerce.number().nonnegative().max(1_000_000_000),
    currency: z.string().trim().length(3).default("NGN"),
    condition: z.enum(["NEW", "USED", "REFURBISHED"]),
    availability: z
      .enum(["AVAILABLE", "RESERVED", "SOLD", "UNAVAILABLE"])
      .default("AVAILABLE"),
    whatsapp: contactSchema,
    expiresAt: z.coerce.date().optional().nullable(),
    media: z.array(uploadedMediaSchema).min(1).max(MAX_MEDIA_ITEMS),
  })
  .superRefine((value, ctx) => {
    if (
      (value.listingKind === "DEAL" || value.listingKind === "PROMOTION") &&
      !value.expiresAt
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Deals and promotions require an expiry date.",
      });
    }
    if (value.listingKind === "USED_ITEM" && value.condition === "NEW") {
      ctx.addIssue({
        code: "custom",
        path: ["condition"],
        message: "Used items should be USED or REFURBISHED.",
      });
    }
  });

export type ProductCreateInput = z.infer<typeof ProductCreateSchema>;

export function productToDiscoveryInput(input: ProductCreateInput) {
  const isDeal =
    input.listingKind === "DEAL" || input.listingKind === "PROMOTION";

  return {
    type: isDeal ? ("DEAL" as const) : ("PRODUCT" as const),
    title: input.title,
    description: input.description,
    categoryId: input.categoryId,
    locationId: input.locationId,
    placeId: input.placeId ?? null,
    businessId: input.businessId ?? null,
    price: input.price,
    currency: input.currency,
    condition: input.condition,
    availability: input.availability,
    whatsapp: input.whatsapp,
    expiresAt: input.expiresAt ?? null,
    media: input.media,
    status: "PUBLISHED" as const,
    visibility: "PUBLIC" as const,
  };
}
