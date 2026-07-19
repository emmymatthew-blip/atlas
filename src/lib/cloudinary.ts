import { v2 as cloudinary, type UploadApiOptions, type UploadApiResponse } from "cloudinary";

let configured = false;

export function getCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

export function uploadBuffer(
  buffer: Buffer,
  options: UploadApiOptions,
): Promise<UploadApiResponse> {
  const client = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(error ?? new Error("Cloudinary upload returned no result."));
        return;
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

export function cloudinaryThumbUrl(
  publicId: string,
  options?: {
    width?: number;
    height?: number;
    resourceType?: "image" | "video";
  },
) {
  const width = options?.width ?? 480;
  const height = options?.height ?? 480;
  const resourceType = options?.resourceType ?? "image";

  return getCloudinary().url(publicId, {
    secure: true,
    resource_type: resourceType,
    width,
    height,
    crop: "fill",
    gravity: "auto",
    quality: "auto",
    fetch_format: resourceType === "video" ? "jpg" : "auto",
  });
}
