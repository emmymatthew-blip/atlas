import { z } from "zod";

/**
 * Shared validation layer (Zod).
 *
 * Feature-specific schemas live in features/<name>/schemas.
 * Cross-cutting schemas live here.
 *
 * Flow:
 *   Component → Hook → Service → API → validate → Database
 */

export const idSchema = z.string().uuid();

export const paginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;
