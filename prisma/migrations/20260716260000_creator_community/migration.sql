-- Milestone 12: Creator + community network

DO $$ BEGIN
  CREATE TYPE "CreatorType" AS ENUM (
    'COMMUNITY_EXPLORER',
    'LOCAL_EXPERT',
    'CONTENT_CREATOR',
    'BUSINESS_CREATOR'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "CreatorStatus" AS ENUM ('INACTIVE', 'ACTIVE', 'SUSPENDED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "CollaborationStatus" AS ENUM (
    'INTEREST',
    'PROPOSED',
    'ACTIVE',
    'ENDED'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Extend DiscoveryType with community types
DO $$ BEGIN
  ALTER TYPE "DiscoveryType" ADD VALUE IF NOT EXISTS 'GUIDE';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TYPE "DiscoveryType" ADD VALUE IF NOT EXISTS 'RECOMMENDATION';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TYPE "DiscoveryType" ADD VALUE IF NOT EXISTS 'LIST';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TYPE "DiscoveryType" ADD VALUE IF NOT EXISTS 'LOCAL_TIP';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "profiles"
  ADD COLUMN IF NOT EXISTS "creator_status" "CreatorStatus" NOT NULL DEFAULT 'INACTIVE',
  ADD COLUMN IF NOT EXISTS "creator_type" "CreatorType",
  ADD COLUMN IF NOT EXISTS "creator_bio" TEXT,
  ADD COLUMN IF NOT EXISTS "creator_categories" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "creator_locations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "reputation_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "local_expert" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "creator_activated_at" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "profiles_creator_status_idx" ON "profiles"("creator_status");
CREATE INDEX IF NOT EXISTS "profiles_reputation_score_idx" ON "profiles"("reputation_score");
CREATE INDEX IF NOT EXISTS "profiles_local_expert_idx" ON "profiles"("local_expert");

ALTER TABLE "collections"
  ADD COLUMN IF NOT EXISTS "description" TEXT,
  ADD COLUMN IF NOT EXISTS "slug" TEXT,
  ADD COLUMN IF NOT EXISTS "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE';

CREATE UNIQUE INDEX IF NOT EXISTS "collections_slug_key" ON "collections"("slug");
CREATE INDEX IF NOT EXISTS "collections_visibility_idx" ON "collections"("visibility");

CREATE TABLE IF NOT EXISTS "creator_collaborations" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "creator_id" UUID NOT NULL,
  "business_id" UUID NOT NULL,
  "discovery_id" UUID,
  "status" "CollaborationStatus" NOT NULL DEFAULT 'INTEREST',
  "notes" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "creator_collaborations_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "creator_collaborations_creator_id_status_idx"
  ON "creator_collaborations"("creator_id", "status");
CREATE INDEX IF NOT EXISTS "creator_collaborations_business_id_status_idx"
  ON "creator_collaborations"("business_id", "status");

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'creator_collaborations_creator_id_fkey'
  ) THEN
    ALTER TABLE "creator_collaborations"
      ADD CONSTRAINT "creator_collaborations_creator_id_fkey"
      FOREIGN KEY ("creator_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'creator_collaborations_business_id_fkey'
  ) THEN
    ALTER TABLE "creator_collaborations"
      ADD CONSTRAINT "creator_collaborations_business_id_fkey"
      FOREIGN KEY ("business_id") REFERENCES "businesses"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'creator_collaborations_discovery_id_fkey'
  ) THEN
    ALTER TABLE "creator_collaborations"
      ADD CONSTRAINT "creator_collaborations_discovery_id_fkey"
      FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
