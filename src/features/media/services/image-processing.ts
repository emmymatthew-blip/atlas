import sharp from "sharp";

export type ProcessedImage = {
  buffer: Buffer;
  thumbnail: Buffer;
  /** Extra-small variant for slow / save-data mobile clients */
  lowBandwidth: Buffer;
  width: number;
  height: number;
  mimeType: "image/webp";
  sizeBytes: number;
};

/**
 * Compress + normalize images for discovery delivery.
 * Generates main WebP, thumbnail, and low-bandwidth preview.
 */
export async function processDiscoveryImage(
  input: Buffer,
): Promise<ProcessedImage> {
  const image = sharp(input, { failOn: "none" }).rotate();

  const main = await image
    .clone()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const thumb = await sharp(input, { failOn: "none" })
    .rotate()
    .resize({
      width: 480,
      height: 480,
      fit: "cover",
    })
    .webp({ quality: 75 })
    .toBuffer();

  const lowBandwidth = await sharp(input, { failOn: "none" })
    .rotate()
    .resize({
      width: 320,
      height: 320,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 55 })
    .toBuffer();

  return {
    buffer: main.data,
    thumbnail: thumb,
    lowBandwidth,
    width: main.info.width,
    height: main.info.height,
    mimeType: "image/webp",
    sizeBytes: main.data.byteLength,
  };
}

export async function extractImageMeta(input: Buffer) {
  const meta = await sharp(input, { failOn: "none" }).metadata();
  return {
    width: meta.width ?? null,
    height: meta.height ?? null,
    format: meta.format ?? null,
  };
}
