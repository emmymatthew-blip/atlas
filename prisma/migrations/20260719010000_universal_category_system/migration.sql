-- Atlas Universal Category System
-- Extends categories for hierarchy, discovery-type mapping, popularity, and admin readiness.
-- Adds business secondary categories + specialties.

ALTER TABLE "categories"
  ADD COLUMN IF NOT EXISTS "description" TEXT,
  ADD COLUMN IF NOT EXISTS "color" TEXT,
  ADD COLUMN IF NOT EXISTS "discovery_types" "DiscoveryType"[] NOT NULL DEFAULT ARRAY[]::"DiscoveryType"[],
  ADD COLUMN IF NOT EXISTS "keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "is_active" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "is_popular" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "sort_order" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS "categories_parent_id_sort_order_idx"
  ON "categories"("parent_id", "sort_order");

CREATE INDEX IF NOT EXISTS "categories_is_active_sort_order_idx"
  ON "categories"("is_active", "sort_order");

CREATE INDEX IF NOT EXISTS "categories_is_popular_idx"
  ON "categories"("is_popular");

ALTER TABLE "businesses"
  ADD COLUMN IF NOT EXISTS "specialties" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE TABLE IF NOT EXISTS "business_secondary_categories" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "business_id" UUID NOT NULL,
  "category_id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_secondary_categories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "business_secondary_categories_business_id_category_id_key"
  ON "business_secondary_categories"("business_id", "category_id");

CREATE INDEX IF NOT EXISTS "business_secondary_categories_category_id_idx"
  ON "business_secondary_categories"("category_id");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'business_secondary_categories_business_id_fkey'
  ) THEN
    ALTER TABLE "business_secondary_categories"
      ADD CONSTRAINT "business_secondary_categories_business_id_fkey"
      FOREIGN KEY ("business_id") REFERENCES "businesses"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'business_secondary_categories_category_id_fkey'
  ) THEN
    ALTER TABLE "business_secondary_categories"
      ADD CONSTRAINT "business_secondary_categories_category_id_fkey"
      FOREIGN KEY ("category_id") REFERENCES "categories"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
