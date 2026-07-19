import { z } from "zod";

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB
export const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024; // 15MB
export const MAX_MEDIA_ITEMS = 10;
export const DOCUMENT_MIME_TYPES = ["application/pdf"] as const;

export const mediaUploadSchema = z.object({
  bucket: z.enum(["discoveries", "businesses", "avatars", "quotes"]).default("discoveries"),
  sortOrder: z.coerce.number().int().min(0).max(20).default(0),
});

export const uploadedMediaSchema = z.object({
  url: z.string().url(),
  thumbnailUrl: z.string().url().optional().nullable(),
  type: z.enum(["IMAGE", "VIDEO", "DOCUMENT"]),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
  sizeBytes: z.number().int().positive().optional().nullable(),
  mimeType: z.string().optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
});

/** Discovery Media rows only support IMAGE | VIDEO (Prisma MediaType). */
export const discoveryMediaSchema = uploadedMediaSchema.extend({
  type: z.enum(["IMAGE", "VIDEO"]),
});

export type MediaUploadInput = z.infer<typeof mediaUploadSchema>;
export type UploadedMedia = z.infer<typeof uploadedMediaSchema>;
export type DiscoveryMediaUpload = z.infer<typeof discoveryMediaSchema>;

export function validateMediaFile(
  file: File,
  options?: { allowDocuments?: boolean },
): {
  ok: true;
  kind: "IMAGE" | "VIDEO" | "DOCUMENT";
} | { ok: false; error: string } {
  const mime = file.type;

  if ((IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Image must be 10MB or smaller." };
    }
    return { ok: true, kind: "IMAGE" };
  }

  if ((VIDEO_MIME_TYPES as readonly string[]).includes(mime)) {
    if (file.size > MAX_VIDEO_BYTES) {
      return { ok: false, error: "Video must be 50MB or smaller." };
    }
    return { ok: true, kind: "VIDEO" };
  }

  if (
    options?.allowDocuments &&
    (DOCUMENT_MIME_TYPES as readonly string[]).includes(mime)
  ) {
    if (file.size > MAX_DOCUMENT_BYTES) {
      return { ok: false, error: "Document must be 15MB or smaller." };
    }
    return { ok: true, kind: "DOCUMENT" };
  }

  return {
    ok: false,
    error: options?.allowDocuments
      ? "Unsupported file type. Use JPEG, PNG, WebP, AVIF, MP4, WebM, or PDF."
      : "Unsupported file type. Use JPEG, PNG, WebP, AVIF, MP4, or WebM.",
  };
}
