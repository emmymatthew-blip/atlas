-- Milestone 15: Mobile Apps + Global Scale Architecture

DO $$ BEGIN
  CREATE TYPE "DevicePlatform" AS ENUM ('IOS', 'ANDROID', 'WEB');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "profiles"
  ADD COLUMN IF NOT EXISTS "country_code" TEXT,
  ADD COLUMN IF NOT EXISTS "preferred_currency" TEXT NOT NULL DEFAULT 'NGN',
  ADD COLUMN IF NOT EXISTS "language" TEXT NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS "timezone" TEXT NOT NULL DEFAULT 'Africa/Lagos';

CREATE INDEX IF NOT EXISTS "profiles_country_code_idx"
  ON "profiles"("country_code");

ALTER TABLE "locations"
  ADD COLUMN IF NOT EXISTS "country_code" TEXT,
  ADD COLUMN IF NOT EXISTS "timezone" TEXT,
  ADD COLUMN IF NOT EXISTS "currency_code" TEXT;

CREATE INDEX IF NOT EXISTS "locations_country_code_city_idx"
  ON "locations"("country_code", "city");

CREATE TABLE IF NOT EXISTS "device_tokens" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "token" TEXT NOT NULL,
  "platform" "DevicePlatform" NOT NULL,
  "user_agent" TEXT,
  "last_active_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "revoked_at" TIMESTAMP(3),
  CONSTRAINT "device_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "device_tokens_token_key"
  ON "device_tokens"("token");

CREATE INDEX IF NOT EXISTS "device_tokens_user_id_platform_idx"
  ON "device_tokens"("user_id", "platform");

CREATE INDEX IF NOT EXISTS "device_tokens_revoked_at_idx"
  ON "device_tokens"("revoked_at");

DO $$ BEGIN
  ALTER TABLE "device_tokens"
    ADD CONSTRAINT "device_tokens_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Seed country codes for known launch / expansion markets when city rows exist
UPDATE "locations"
SET
  "country_code" = CASE
    WHEN lower("country") IN ('nigeria', 'ng') THEN 'NG'
    WHEN lower("country") IN ('united kingdom', 'uk', 'great britain', 'england') THEN 'GB'
    WHEN lower("country") IN ('united states', 'usa', 'us') THEN 'US'
    WHEN lower("country") IN ('canada', 'ca') THEN 'CA'
    WHEN lower("country") IN ('australia', 'au') THEN 'AU'
    ELSE "country_code"
  END,
  "currency_code" = CASE
    WHEN lower("country") IN ('nigeria', 'ng') THEN 'NGN'
    WHEN lower("country") IN ('united kingdom', 'uk', 'great britain', 'england') THEN 'GBP'
    WHEN lower("country") IN ('united states', 'usa', 'us') THEN 'USD'
    WHEN lower("country") IN ('canada', 'ca') THEN 'CAD'
    WHEN lower("country") IN ('australia', 'au') THEN 'AUD'
    ELSE "currency_code"
  END,
  "timezone" = CASE
    WHEN lower("country") IN ('nigeria', 'ng') THEN 'Africa/Lagos'
    WHEN lower("country") IN ('united kingdom', 'uk', 'great britain', 'england') THEN 'Europe/London'
    WHEN lower("country") IN ('united states', 'usa', 'us') THEN 'America/New_York'
    WHEN lower("country") IN ('canada', 'ca') THEN 'America/Toronto'
    WHEN lower("country") IN ('australia', 'au') THEN 'Australia/Sydney'
    ELSE "timezone"
  END
WHERE "country_code" IS NULL;
