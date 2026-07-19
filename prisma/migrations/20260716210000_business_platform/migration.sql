-- Business platform: verification, media, hours, events

DO $$ BEGIN
  CREATE TYPE "VerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "BusinessEventType" AS ENUM ('PROFILE_VIEW', 'WHATSAPP_CLICK');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "businesses"
  ADD COLUMN IF NOT EXISTS "logo_url" TEXT,
  ADD COLUMN IF NOT EXISTS "cover_url" TEXT,
  ADD COLUMN IF NOT EXISTS "opening_hours" JSONB,
  ADD COLUMN IF NOT EXISTS "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
  ADD COLUMN IF NOT EXISTS "published_at" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "businesses_verification_status_idx"
  ON "businesses"("verification_status");

CREATE TABLE IF NOT EXISTS "business_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "business_id" UUID NOT NULL,
  "user_id" UUID,
  "type" "BusinessEventType" NOT NULL,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "business_events_business_id_type_idx"
  ON "business_events"("business_id", "type");

CREATE INDEX IF NOT EXISTS "business_events_created_at_idx"
  ON "business_events"("created_at");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'business_events_business_id_fkey'
  ) THEN
    ALTER TABLE "business_events"
      ADD CONSTRAINT "business_events_business_id_fkey"
      FOREIGN KEY ("business_id") REFERENCES "businesses"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
