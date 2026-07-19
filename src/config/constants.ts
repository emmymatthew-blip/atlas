/**
 * Shared constants for Atlas.
 * Feature-specific constants live inside their feature folders.
 */

export const APP_NAME = "Atlas";

/**
 * Interaction types used by engagement tracking.
 * WhatsApp contact actions must persist WHATSAPP_CONTACT.
 */
export const INTERACTION_TYPES = {
  VIEW: "VIEW",
  SAVE: "SAVE",
  SHARE: "SHARE",
  WHATSAPP_CONTACT: "WHATSAPP_CONTACT",
  FOLLOW: "FOLLOW",
  HIDE: "HIDE",
  REPORT: "REPORT",
  CLICK: "CLICK",
} as const;

export type InteractionType =
  (typeof INTERACTION_TYPES)[keyof typeof INTERACTION_TYPES];
