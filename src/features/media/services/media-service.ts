import { randomUUID } from "node:crypto";
import {
  cloudinaryThumbUrl,
  uploadBuffer,
} from "@/lib/cloudinary";
import { processDiscoveryImage } from "@/features/media/services/image-processing";
import {
  validateMediaFile,
  type UploadedMedia,
} from "@/features/media/schemas";
import { fail, ok, type ServiceResult } from "@/services";

export type StorageBucket = "discoveries" | "businesses" | "avatars" | "quotes";

function folderForBucket(bucket: StorageBucket, userId: string) {
  return `atlas/${bucket}/${userId}`;
}

/**
 * Validate → process (images) → upload to Cloudinary → return public URLs.
 */
export async function uploadDiscoveryMedia(input: {
  userId: string;
  file: File;
  bucket?: StorageBucket;
  sortOrder?: number;
}): Promise<ServiceResult<UploadedMedia>> {
  const bucket = input.bucket ?? "discoveries";
  const validation = validateMediaFile(input.file, {
    allowDocuments: bucket === "quotes",
  });
  if (!validation.ok) {
    return fail(validation.error, "MEDIA_VALIDATION_FAILED");
  }

  const sortOrder = input.sortOrder ?? 0;
  const arrayBuffer = await input.file.arrayBuffer();
  const original = Buffer.from(arrayBuffer);
  const id = randomUUID();
  const folder = folderForBucket(bucket, input.userId);

  try {
    if (validation.kind === "IMAGE") {
      const processed = await processDiscoveryImage(original);
      const uploaded = await uploadBuffer(processed.buffer, {
        folder,
        public_id: id,
        resource_type: "image",
        format: "webp",
        overwrite: false,
      });

      return ok({
        url: uploaded.secure_url,
        thumbnailUrl: cloudinaryThumbUrl(uploaded.public_id),
        type: "IMAGE",
        width: uploaded.width ?? processed.width,
        height: uploaded.height ?? processed.height,
        sizeBytes: processed.sizeBytes,
        mimeType: processed.mimeType,
        sortOrder,
      });
    }

    if (validation.kind === "DOCUMENT") {
      const uploaded = await uploadBuffer(original, {
        folder,
        public_id: id,
        resource_type: "raw",
        overwrite: false,
      });
      return ok({
        url: uploaded.secure_url,
        thumbnailUrl: null,
        type: "DOCUMENT",
        width: null,
        height: null,
        sizeBytes: original.byteLength,
        mimeType: input.file.type,
        sortOrder,
      });
    }

    const uploaded = await uploadBuffer(original, {
      folder,
      public_id: id,
      resource_type: "video",
      overwrite: false,
    });

    return ok({
      url: uploaded.secure_url,
      thumbnailUrl: cloudinaryThumbUrl(uploaded.public_id, {
        width: 640,
        height: 360,
        resourceType: "video",
      }),
      type: "VIDEO",
      width: uploaded.width ?? null,
      height: uploaded.height ?? null,
      sizeBytes: original.byteLength,
      mimeType: input.file.type,
      sortOrder,
    });
  } catch (error) {
    return fail(
      error instanceof Error ? error.message : "Media upload failed.",
      "MEDIA_UPLOAD_FAILED",
    );
  }
}
