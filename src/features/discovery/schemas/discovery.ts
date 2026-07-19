import { z } from "zod";
import {
  MAX_MEDIA_ITEMS,
  discoveryMediaSchema,
} from "@/features/media/schemas";

/** UI-facing creation types including high-value categories. */
export const discoveryCreateTypeSchema = z.enum([
  "PRODUCT",
  "SERVICE",
  "DEAL",
  "EVENT",
  "BUSINESS",
  "POST",
  "GUIDE",
  "RECOMMENDATION",
  "LIST",
  "LOCAL_TIP",
  "JOB",
  "PROPERTY",
]);

export const pricingTypeSchema = z.enum([
  "FIXED_PRICE",
  "STARTING_FROM",
  "REQUEST_QUOTE",
]);

const discoveryFieldsSchema = z.object({
  type: discoveryCreateTypeSchema,
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(5000).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  locationId: z.string().uuid().optional().nullable(),
  placeId: z.string().uuid().optional().nullable(),
  businessId: z.string().uuid().optional().nullable(),
  whatsapp: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^\+?[0-9\s-]+$/)
    .optional()
    .nullable(),
  price: z.coerce.number().nonnegative().max(1_000_000_000).optional().nullable(),
  currency: z.string().trim().length(3).default("NGN"),
  pricingType: pricingTypeSchema.optional().nullable(),
  quoteEnabled: z.boolean().optional().default(false),
  startingPrice: z.coerce
    .number()
    .nonnegative()
    .max(1_000_000_000)
    .optional()
    .nullable(),
  condition: z.enum(["NEW", "USED", "REFURBISHED"]).optional().nullable(),
  availability: z
    .enum(["AVAILABLE", "RESERVED", "SOLD", "UNAVAILABLE"])
    .optional()
    .nullable(),
  venue: z.string().trim().max(200).optional().nullable(),
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
  organizer: z.string().trim().max(120).optional().nullable(),
  externalUrl: z
    .union([z.string().trim().url(), z.literal(""), z.null()])
    .optional()
    .transform((value) => (value === "" || value == null ? null : value)),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY"])
    .optional()
    .nullable(),
  experienceLevel: z
    .enum(["ENTRY", "MID", "SENIOR", "EXECUTIVE", "ANY"])
    .optional()
    .nullable(),
  salaryMin: z.coerce
    .number()
    .nonnegative()
    .max(1_000_000_000)
    .optional()
    .nullable(),
  salaryMax: z.coerce
    .number()
    .nonnegative()
    .max(1_000_000_000)
    .optional()
    .nullable(),
  requirements: z.string().trim().max(5000).optional().nullable(),
  propertyType: z
    .enum(["APARTMENT", "HOUSE", "OFFICE", "LAND", "SHORT_LET"])
    .optional()
    .nullable(),
  listingType: z
    .enum(["FOR_SALE", "FOR_RENT", "SHORT_LET"])
    .optional()
    .nullable(),
  bedrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  features: z.string().trim().max(2000).optional().nullable(),
  visibility: z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]).default("PUBLIC"),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).default("PUBLISHED"),
  expiresAt: z.coerce.date().optional().nullable(),
  scheduledAt: z.coerce.date().optional().nullable(),
  media: z.array(discoveryMediaSchema).max(MAX_MEDIA_ITEMS).default([]),
  /** Provider-built quote intake fields (SERVICE + quote-enabled). */
  quoteFormQuestions: z
    .array(
      z.object({
        key: z
          .string()
          .trim()
          .min(1)
          .max(64)
          .regex(/^[a-z0-9_]+$/, "Use lowercase keys like event_type"),
        label: z.string().trim().min(2).max(120),
        inputType: z
          .enum(["TEXT", "TEXTAREA", "SELECT", "NUMBER"])
          .default("TEXT"),
        options: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
        placeholder: z.string().trim().max(160).optional().nullable(),
        required: z.boolean().default(false),
      }),
    )
    .max(20)
    .optional()
    .default([]),
});

export const DiscoveryCreateSchema = discoveryFieldsSchema.superRefine(
  (value, ctx) => {
    if (value.type === "DEAL" && !value.expiresAt) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Deals should include an expiry date.",
      });
    }
    if (value.type === "EVENT" && !value.startsAt) {
      ctx.addIssue({
        code: "custom",
        path: ["startsAt"],
        message: "Events require a start date.",
      });
    }
    if (value.type === "PRODUCT" && value.price == null) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "Products require a price.",
      });
    }
    if (value.type === "SERVICE") {
      const title = value.title.trim();
      const words = title.split(/\s+/).filter(Boolean);
      if (title.length < 12) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message:
            "Use a descriptive service title (at least 12 characters).",
        });
      }
      if (words.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message:
            "Describe what you offer — e.g. “Wedding photography in Abuja”.",
        });
      }
      if (!value.description || value.description.trim().length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["description"],
          message: "Services require a description (at least 10 characters).",
        });
      }
      if (!value.categoryId) {
        ctx.addIssue({
          code: "custom",
          path: ["categoryId"],
          message: "Services require a category.",
        });
      }
      if (!value.pricingType) {
        ctx.addIssue({
          code: "custom",
          path: ["pricingType"],
          message: "Services require a pricing type.",
        });
      }
      if (value.pricingType === "FIXED_PRICE" && value.price == null) {
        ctx.addIssue({
          code: "custom",
          path: ["price"],
          message: "Fixed-price services require a price.",
        });
      }
      if (
        value.pricingType === "STARTING_FROM" &&
        value.startingPrice == null
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["startingPrice"],
          message: "Starting-from services require a starting price.",
        });
      }
      if (value.pricingType === "REQUEST_QUOTE" && !value.quoteEnabled) {
        ctx.addIssue({
          code: "custom",
          path: ["quoteEnabled"],
          message: "Request-quote services must enable quotes.",
        });
      }
    }
    if (value.type === "JOB") {
      if (!value.employmentType) {
        ctx.addIssue({
          code: "custom",
          path: ["employmentType"],
          message: "Jobs require an employment type.",
        });
      }
      if (!value.expiresAt) {
        ctx.addIssue({
          code: "custom",
          path: ["expiresAt"],
          message: "Jobs require an expiry date.",
        });
      }
      if (!value.organizer) {
        ctx.addIssue({
          code: "custom",
          path: ["organizer"],
          message: "Jobs require a company name.",
        });
      }
    }
    if (value.type === "PROPERTY") {
      if (!value.propertyType) {
        ctx.addIssue({
          code: "custom",
          path: ["propertyType"],
          message: "Properties require a property type.",
        });
      }
      if (value.price == null) {
        ctx.addIssue({
          code: "custom",
          path: ["price"],
          message: "Properties require a price.",
        });
      }
    }
    // JOB may omit media; all other types need at least one item
    if (value.type !== "JOB" && value.media.length < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["media"],
        message:
          value.type === "PROPERTY"
            ? "Properties require at least one image."
            : value.type === "SERVICE"
              ? "Services require at least one work example (image or video)."
              : "At least one media item is required.",
      });
    }
  },
);

export const DiscoveryUpdateSchema = discoveryFieldsSchema.partial().extend({
  media: z.array(discoveryMediaSchema).max(MAX_MEDIA_ITEMS).optional(),
});

/** @deprecated Prefer DiscoveryCreateSchema */
export const createDiscoverySchema = DiscoveryCreateSchema;
/** @deprecated Prefer DiscoveryUpdateSchema */
export const updateDiscoverySchema = DiscoveryUpdateSchema;
export const discoveryTypeSchema = discoveryCreateTypeSchema;

export type CreateDiscoveryInput = z.infer<typeof DiscoveryCreateSchema>;
export type UpdateDiscoveryInput = z.infer<typeof DiscoveryUpdateSchema>;
export type PricingTypeValue = z.infer<typeof pricingTypeSchema>;
