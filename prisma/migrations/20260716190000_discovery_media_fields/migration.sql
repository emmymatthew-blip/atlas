-- AlterTable discoveries: contact + pricing fields
ALTER TABLE "discoveries" ADD COLUMN IF NOT EXISTS "whatsapp" TEXT;
ALTER TABLE "discoveries" ADD COLUMN IF NOT EXISTS "price" DECIMAL(12,2);
ALTER TABLE "discoveries" ADD COLUMN IF NOT EXISTS "currency" TEXT DEFAULT 'NGN';

-- AlterTable media: processing metadata
ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "width" INTEGER;
ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "height" INTEGER;
ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "size_bytes" INTEGER;
ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "mime_type" TEXT;
