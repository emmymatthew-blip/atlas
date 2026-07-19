/**
 * MVP role model.
 * Expand in later milestones (BUSINESS_MEMBER, CREATOR, MODERATOR, etc.).
 */
export const ROLES = {
  USER: "USER",
  BUSINESS_OWNER: "BUSINESS_OWNER",
  ADMIN: "ADMIN",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
