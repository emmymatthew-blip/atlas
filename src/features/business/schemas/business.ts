import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(7)
  .max(20)
  .regex(/^\+?[0-9\s\-()]+$/, "Invalid phone number");

const openingHoursSchema = z
  .record(z.string(), z.string().max(80))
  .optional()
  .nullable();

export const BusinessCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.string().uuid({ message: "Category is required" }),
  /** Additional categories beyond the primary */
  secondaryCategoryIds: z
    .array(z.string().uuid())
    .max(5)
    .optional()
    .default([]),
  /** Specialty tags shown on the profile */
  specialties: z
    .array(z.string().trim().min(1).max(60))
    .max(12)
    .optional()
    .default([]),
  locationId: z.string().uuid({ message: "Location is required" }),
  placeId: z.string().uuid().optional().nullable(),
  phone: phoneSchema.optional().nullable(),
  whatsapp: phoneSchema,
  website: z
    .union([z.string().trim().url(), z.literal(""), z.null()])
    .optional()
    .transform((value) => (value === "" || value == null ? null : value)),
  logoUrl: z.string().url().optional().nullable(),
  coverUrl: z.string().url().optional().nullable(),
  openingHours: openingHoursSchema,
  publish: z.boolean().default(true),
});

export const BusinessUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(10).max(2000).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  secondaryCategoryIds: z.array(z.string().uuid()).max(5).optional(),
  specialties: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
  locationId: z.string().uuid().optional().nullable(),
  placeId: z.string().uuid().optional().nullable(),
  phone: phoneSchema.optional().nullable(),
  whatsapp: phoneSchema.optional().nullable(),
  website: z
    .union([z.string().trim().url(), z.literal(""), z.null()])
    .optional()
    .transform((value) => (value === "" || value == null ? null : value)),
  logoUrl: z.string().url().optional().nullable(),
  coverUrl: z.string().url().optional().nullable(),
  openingHours: openingHoursSchema,
  verificationStatus: z
    .enum(["UNVERIFIED", "PENDING", "VERIFIED"])
    .optional(),
  publish: z.boolean().optional(),
});

export type BusinessCreateInput = z.infer<typeof BusinessCreateSchema>;
export type BusinessUpdateInput = z.infer<typeof BusinessUpdateSchema>;

/** @deprecated Prefer BusinessCreateSchema */
export const createBusinessSchema = BusinessCreateSchema;
/** @deprecated Prefer BusinessUpdateSchema */
export const updateBusinessSchema = BusinessUpdateSchema;
export type CreateBusinessInput = BusinessCreateInput;
export type UpdateBusinessInput = BusinessUpdateInput;
