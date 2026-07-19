-- Milestone 13: Advanced Business Growth Platform

DO $$ BEGIN
  ALTER TYPE "DiscoveryStatus" ADD VALUE IF NOT EXISTS 'SCHEDULED';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "BusinessPlan" AS ENUM ('FREE', 'BUSINESS_PRO', 'ENTERPRISE');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "CampaignStatus" AS ENUM (
    'DRAFT', 'SCHEDULED', 'ACTIVE', 'PAUSED', 'ENDED'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "LeadType" AS ENUM (
    'WHATSAPP_CONTACT', 'PHONE_CLICK', 'WEBSITE_CLICK', 'PROFILE_INTEREST'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Extend BusinessEventType
DO $$ BEGIN
  ALTER TYPE "BusinessEventType" ADD VALUE IF NOT EXISTS 'PHONE_CLICK';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TYPE "BusinessEventType" ADD VALUE IF NOT EXISTS 'WEBSITE_CLICK';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TYPE "BusinessEventType" ADD VALUE IF NOT EXISTS 'LEAD_GENERATED';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "businesses"
  ADD COLUMN IF NOT EXISTS "growth_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "response_rate" DOUBLE PRECISION;

CREATE INDEX IF NOT EXISTS "businesses_growth_score_idx" ON "businesses"("growth_score");

ALTER TABLE "discoveries"
  ADD COLUMN IF NOT EXISTS "scheduled_at" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "discoveries_scheduled_at_idx" ON "discoveries"("scheduled_at");

CREATE TABLE IF NOT EXISTS "campaigns" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "business_id" UUID NOT NULL,
  "discovery_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "audience" JSONB,
  "location_id" UUID,
  "location_hint" TEXT,
  "starts_at" TIMESTAMP(3) NOT NULL,
  "ends_at" TIMESTAMP(3) NOT NULL,
  "status" "CampaignStatus" NOT NULL DEFAULT 'DRAFT',
  "boost_weight" DOUBLE PRECISION NOT NULL DEFAULT 0.12,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "campaigns_business_id_status_idx" ON "campaigns"("business_id", "status");
CREATE INDEX IF NOT EXISTS "campaigns_discovery_id_status_idx" ON "campaigns"("discovery_id", "status");
CREATE INDEX IF NOT EXISTS "campaigns_status_starts_at_ends_at_idx" ON "campaigns"("status", "starts_at", "ends_at");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'campaigns_business_id_fkey') THEN
    ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_business_id_fkey"
      FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'campaigns_discovery_id_fkey') THEN
    ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_discovery_id_fkey"
      FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'campaigns_location_id_fkey') THEN
    ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_location_id_fkey"
      FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "business_leads" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "business_id" UUID NOT NULL,
  "discovery_id" UUID,
  "user_id" UUID,
  "type" "LeadType" NOT NULL,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_leads_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "business_leads_business_id_created_at_idx"
  ON "business_leads"("business_id", "created_at");
CREATE INDEX IF NOT EXISTS "business_leads_type_created_at_idx"
  ON "business_leads"("type", "created_at");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_leads_business_id_fkey') THEN
    ALTER TABLE "business_leads" ADD CONSTRAINT "business_leads_business_id_fkey"
      FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_leads_discovery_id_fkey') THEN
    ALTER TABLE "business_leads" ADD CONSTRAINT "business_leads_discovery_id_fkey"
      FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "business_subscriptions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "business_id" UUID NOT NULL,
  "plan" "BusinessPlan" NOT NULL DEFAULT 'FREE',
  "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
  "features" JSONB,
  "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ends_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "business_subscriptions_business_id_key"
  ON "business_subscriptions"("business_id");
CREATE INDEX IF NOT EXISTS "business_subscriptions_plan_status_idx"
  ON "business_subscriptions"("plan", "status");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'business_subscriptions_business_id_fkey') THEN
    ALTER TABLE "business_subscriptions" ADD CONSTRAINT "business_subscriptions_business_id_fkey"
      FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
