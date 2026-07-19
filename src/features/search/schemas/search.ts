import { z } from "zod";

export const searchQuerySchema = z.object({
  q: z.string().trim().max(120).optional().nullable(),
  category: z.string().uuid().optional().nullable(),
  location: z.string().optional().nullable(), // uuid or city name
  type: z
    .enum([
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
    ])
    .optional()
    .nullable(),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY"])
    .optional()
    .nullable(),
  propertyType: z
    .enum(["APARTMENT", "HOUSE", "OFFICE", "LAND", "SHORT_LET"])
    .optional()
    .nullable(),
  minPrice: z.coerce.number().nonnegative().optional().nullable(),
  maxPrice: z.coerce.number().nonnegative().optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).max(50).optional().nullable(),
  cursor: z.string().optional().nullable(),
  limit: z.coerce.number().int().min(1).max(30).default(12),
  lat: z.coerce.number().min(-90).max(90).optional().nullable(),
  lng: z.coerce.number().min(-180).max(180).optional().nullable(),
  nearMe: z
    .union([z.literal("1"), z.literal("true"), z.literal("0"), z.literal("false")])
    .optional()
    .nullable(),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
