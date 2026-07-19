"use client";

/**
 * @deprecated Prefer AtlasLocationPicker. Kept as a named alias for older imports.
 */
export {
  AtlasLocationPicker as LocationPicker,
  type AtlasLocationValue,
} from "./atlas-location-picker";

/** Legacy shape used by create-options payloads / previews */
export type LocationOption = {
  id: string;
  city: string;
  country: string;
  district: string | null;
  region?: string | null;
  address?: string | null;
};
