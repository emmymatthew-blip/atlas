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
 * Jobs are Discoveries with type JOB.
 * Atlas discovers opportunities — WhatsApp is the contact layer.
 */
export const JobCreateSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().min(10).max(5000),
    /** Company / business name (also stored on organizer for display) */
    company: z.string().trim().min(2).max(120),
    categoryId: z.string().uuid().optional().nullable(),
    locationId: z.string().uuid(),
    placeId: z.string().uuid().optional().nullable(),
    businessId: z.string().uuid().optional().nullable(),
    employmentType: z.enum([
      "FULL_TIME",
      "PART_TIME",
      "CONTRACT",
      "INTERNSHIP",
      "TEMPORARY",
    ]),
    experienceLevel: z
      .enum(["ENTRY", "MID", "SENIOR", "EXECUTIVE", "ANY"])
      .default("ANY"),
    salaryMin: z.coerce.number().nonnegative().max(1_000_000_000).optional().nullable(),
    salaryMax: z.coerce.number().nonnegative().max(1_000_000_000).optional().nullable(),
    requirements: z.string().trim().max(5000).optional().nullable(),
    whatsapp: contactSchema,
    expiresAt: z.coerce.date(),
    media: z.array(uploadedMediaSchema).max(MAX_MEDIA_ITEMS).default([]),
  })
  .superRefine((value, ctx) => {
    if (
      value.salaryMin != null &&
      value.salaryMax != null &&
      value.salaryMax < value.salaryMin
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salaryMax"],
        message: "Max salary must be greater than or equal to min salary.",
      });
    }
    if (value.expiresAt.getTime() <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Expiry must be in the future.",
      });
    }
  });

export type JobCreateInput = z.infer<typeof JobCreateSchema>;

export function jobToDiscoveryInput(input: JobCreateInput) {
  return {
    type: "JOB" as const,
    title: input.title,
    description: input.description,
    categoryId: input.categoryId ?? null,
    locationId: input.locationId,
    placeId: input.placeId ?? null,
    businessId: input.businessId ?? null,
    organizer: input.company,
    employmentType: input.employmentType,
    experienceLevel: input.experienceLevel,
    salaryMin: input.salaryMin ?? null,
    salaryMax: input.salaryMax ?? null,
    requirements: input.requirements ?? null,
    whatsapp: input.whatsapp,
    expiresAt: input.expiresAt,
    currency: "NGN",
    price: null,
    media: input.media ?? [],
    status: "PUBLISHED" as const,
    visibility: "PUBLIC" as const,
  };
}

export function formatSalaryRange(input: {
  salaryMin?: { toString(): string } | string | number | null;
  salaryMax?: { toString(): string } | string | number | null;
  currency?: string | null;
}) {
  const currency = input.currency ?? "NGN";
  const min =
    input.salaryMin == null
      ? null
      : typeof input.salaryMin === "object"
        ? input.salaryMin.toString()
        : String(input.salaryMin);
  const max =
    input.salaryMax == null
      ? null
      : typeof input.salaryMax === "object"
        ? input.salaryMax.toString()
        : String(input.salaryMax);
  if (min && max) return `${currency} ${min} – ${max}`;
  if (min) return `From ${currency} ${min}`;
  if (max) return `Up to ${currency} ${max}`;
  return null;
}
