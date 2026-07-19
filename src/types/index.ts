/**
 * Shared domain types.
 * Feature-specific types stay inside features/<name>/types.
 *
 * Core naming:
 * - Discovery  → database entity (future)
 * - DiscoveryCard → UI component (future)
 * - Place → future core entity (areas / destinations)
 */

export type { InteractionType } from "@/config/constants";
export type { Role } from "@/config/permissions";
export type { ServiceResult } from "@/services";
export type { PaginationInput } from "@/lib/validation";

/** Placeholder for the public profile linked to auth.users.id */
export type UserProfileId = string;

/** Placeholder for future Place entity ids */
export type PlaceId = string;

/** Placeholder for future Discovery entity ids */
export type DiscoveryId = string;
