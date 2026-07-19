-- Google Maps Location Intelligence — extend Location/Place + autocomplete cache

ALTER TABLE "locations"
  ADD COLUMN IF NOT EXISTS "google_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "formatted_address" TEXT,
  ADD COLUMN IF NOT EXISTS "viewport" JSONB,
  ADD COLUMN IF NOT EXISTS "plus_code" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "locations_google_place_id_key"
  ON "locations"("google_place_id");

ALTER TABLE "places"
  ADD COLUMN IF NOT EXISTS "google_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "formatted_address" TEXT,
  ADD COLUMN IF NOT EXISTS "rating" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "types" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "website" TEXT,
  ADD COLUMN IF NOT EXISTS "phone" TEXT,
  ADD COLUMN IF NOT EXISTS "opening_hours" JSONB;

CREATE UNIQUE INDEX IF NOT EXISTS "places_google_place_id_key"
  ON "places"("google_place_id");

CREATE TABLE IF NOT EXISTS "location_search_cache" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "query_hash" TEXT NOT NULL,
  "query" TEXT NOT NULL,
  "results" JSONB NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "location_search_cache_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "location_search_cache_query_hash_key"
  ON "location_search_cache"("query_hash");

CREATE INDEX IF NOT EXISTS "location_search_cache_expires_at_idx"
  ON "location_search_cache"("expires_at");
