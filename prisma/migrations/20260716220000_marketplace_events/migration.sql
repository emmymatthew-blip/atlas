-- Marketplace + Events layer (extends Discovery)

DO $$ BEGIN
  CREATE TYPE "ProductCondition" AS ENUM ('NEW', 'USED', 'REFURBISHED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ProductAvailability" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD', 'UNAVAILABLE');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'InteractionType' AND e.enumlabel = 'PRODUCT_VIEW'
  ) THEN
    ALTER TYPE "InteractionType" ADD VALUE 'PRODUCT_VIEW';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'InteractionType' AND e.enumlabel = 'EVENT_VIEW'
  ) THEN
    ALTER TYPE "InteractionType" ADD VALUE 'EVENT_VIEW';
  END IF;
END $$;

ALTER TABLE "discoveries"
  ADD COLUMN IF NOT EXISTS "condition" "ProductCondition",
  ADD COLUMN IF NOT EXISTS "availability" "ProductAvailability" DEFAULT 'AVAILABLE',
  ADD COLUMN IF NOT EXISTS "venue" TEXT,
  ADD COLUMN IF NOT EXISTS "starts_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "ends_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "organizer" TEXT,
  ADD COLUMN IF NOT EXISTS "external_url" TEXT;

CREATE INDEX IF NOT EXISTS "discoveries_expires_at_idx" ON "discoveries"("expires_at");
CREATE INDEX IF NOT EXISTS "discoveries_starts_at_idx" ON "discoveries"("starts_at");
