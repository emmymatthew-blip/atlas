-- Milestone 16: Monetization + Marketplace Economy foundations

ALTER TABLE "campaigns"
  ADD COLUMN IF NOT EXISTS "budget" DECIMAL(12, 2),
  ADD COLUMN IF NOT EXISTS "currency" TEXT NOT NULL DEFAULT 'NGN',
  ADD COLUMN IF NOT EXISTS "moderation_flags" TEXT[] DEFAULT ARRAY[]::TEXT[];
