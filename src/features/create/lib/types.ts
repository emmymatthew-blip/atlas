/**
 * Shared Create Kit types — used by all /create* wizards.
 */

import type { CreateDraftMedia } from "@/features/create/components/listing-photo-uploader";
import type { AtlasLocationValue } from "@/features/location/types/geo";

export type CreateContentType =
  | "SERVICE"
  | "PRODUCT"
  | "EVENT"
  | "JOB"
  | "PROPERTY"
  | "DEAL"
  | "DISCOVERY"
  | "BUSINESS";

export type CreatePhase = "edit" | "review" | "publishing" | "success";

export type CreateSectionId =
  | "media"
  | "basics"
  | "category"
  | "location"
  | "business"
  | "pricing"
  | "details"
  | "contact"
  | "review"
  | "publish";

export type CreateSectionStatus = "incomplete" | "complete" | "warning";

export type CreateSectionDef = {
  id: CreateSectionId;
  label: string;
  /** Estimated minutes for this section (progress UX). */
  estimateMinutes?: number;
  required?: boolean;
};

export type CreateChecklistItem = {
  id: string;
  label: string;
  status: "ok" | "missing" | "recommend";
  hint?: string;
};

export type CreateBusinessOption = {
  id: string;
  name: string;
  ownerId?: string;
  whatsapp?: string | null;
  logoUrl?: string | null;
};

export type CreateDraftEnvelope<T> = {
  version: 1;
  contentType: CreateContentType;
  updatedAt: number;
  data: T;
};

/** Common fields shared across listing wizards. */
export type CreateListingBaseDraft = {
  media: CreateDraftMedia[];
  title: string;
  description: string;
  categoryId: string;
  geo: AtlasLocationValue | null;
  businessId: string;
  whatsapp: string;
  showWhatsApp: boolean;
};

export type PublishStage =
  | "idle"
  | "uploading"
  | "saving"
  | "optimizing"
  | "publishing"
  | "done"
  | "error";
