import { z } from "zod";

export const creatorTypeSchema = z.enum([
  "COMMUNITY_EXPLORER",
  "LOCAL_EXPERT",
  "CONTENT_CREATOR",
  "BUSINESS_CREATOR",
]);

export const activateCreatorSchema = z.object({
  creatorType: creatorTypeSchema,
  creatorBio: z.string().trim().max(800).optional().nullable(),
  creatorCategories: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
  creatorLocations: z.array(z.string().trim().min(1).max(60)).max(8).optional(),
  displayName: z.string().trim().min(2).max(60).optional().nullable(),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9_]+$/i, "Username: letters, numbers, underscore only")
    .optional()
    .nullable(),
});

export const updateCreatorProfileSchema = z.object({
  creatorType: creatorTypeSchema.optional(),
  creatorBio: z.string().trim().max(800).optional().nullable(),
  creatorCategories: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
  creatorLocations: z.array(z.string().trim().min(1).max(60)).max(8).optional(),
  displayName: z.string().trim().min(2).max(60).optional().nullable(),
  bio: z.string().trim().max(500).optional().nullable(),
});

export const communityDiscoveryTypeSchema = z.enum([
  "GUIDE",
  "RECOMMENDATION",
  "LIST",
  "LOCAL_TIP",
  "POST",
]);

export const shareableCollectionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().nullable(),
  visibility: z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]).default("PUBLIC"),
});

export const collaborationInterestSchema = z.object({
  businessId: z.string().uuid(),
  discoveryId: z.string().uuid().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type ActivateCreatorSchema = z.infer<typeof activateCreatorSchema>;
export type UpdateCreatorProfileSchema = z.infer<typeof updateCreatorProfileSchema>;
