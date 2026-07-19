-- Atlas Geo Platform v2 — provider ids, geometry prep, GeoCache

ALTER TABLE "locations"
  ADD COLUMN IF NOT EXISTS "mapbox_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "osm_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "here_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "polygon" JSONB;

CREATE UNIQUE INDEX IF NOT EXISTS "locations_mapbox_place_id_key"
  ON "locations"("mapbox_place_id");
CREATE UNIQUE INDEX IF NOT EXISTS "locations_osm_place_id_key"
  ON "locations"("osm_place_id");
CREATE UNIQUE INDEX IF NOT EXISTS "locations_here_place_id_key"
  ON "locations"("here_place_id");

ALTER TABLE "places"
  ADD COLUMN IF NOT EXISTS "mapbox_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "osm_place_id" TEXT,
  ADD COLUMN IF NOT EXISTS "here_place_id" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "places_mapbox_place_id_key"
  ON "places"("mapbox_place_id");
CREATE UNIQUE INDEX IF NOT EXISTS "places_osm_place_id_key"
  ON "places"("osm_place_id");
CREATE UNIQUE INDEX IF NOT EXISTS "places_here_place_id_key"
  ON "places"("here_place_id");

-- Migrate LocationSearchCache → GeoCache when present
CREATE TABLE IF NOT EXISTS "geo_cache" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "cache_key" TEXT NOT NULL,
  "cache_type" TEXT NOT NULL,
  "query" TEXT,
  "provider" TEXT,
  "payload" JSONB NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "geo_cache_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "geo_cache_cache_key_key"
  ON "geo_cache"("cache_key");
CREATE INDEX IF NOT EXISTS "geo_cache_expires_at_idx"
  ON "geo_cache"("expires_at");
CREATE INDEX IF NOT EXISTS "geo_cache_cache_type_idx"
  ON "geo_cache"("cache_type");

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'location_search_cache'
  ) THEN
    INSERT INTO "geo_cache" ("cache_key", "cache_type", "query", "provider", "payload", "expires_at", "created_at")
    SELECT
      "query_hash",
      'autocomplete',
      "query",
      'google',
      "results",
      "expires_at",
      "created_at"
    FROM "location_search_cache"
    ON CONFLICT ("cache_key") DO NOTHING;

    DROP TABLE IF EXISTS "location_search_cache";
  END IF;
END $$;
