-- Milestone 14: Jobs + Property + High-Value Categories

DO $$ BEGIN
  ALTER TYPE "DiscoveryType" ADD VALUE IF NOT EXISTS 'JOB';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "DiscoveryType" ADD VALUE IF NOT EXISTS 'PROPERTY';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "InteractionType" ADD VALUE IF NOT EXISTS 'JOB_VIEW';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "InteractionType" ADD VALUE IF NOT EXISTS 'PROPERTY_VIEW';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "ReportReason" ADD VALUE IF NOT EXISTS 'SCAM';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "EmploymentType" AS ENUM (
    'FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'TEMPORARY'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ExperienceLevel" AS ENUM (
    'ENTRY', 'MID', 'SENIOR', 'EXECUTIVE', 'ANY'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "PropertyType" AS ENUM (
    'APARTMENT', 'HOUSE', 'OFFICE', 'LAND', 'SHORT_LET'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "PropertyListingType" AS ENUM (
    'FOR_SALE', 'FOR_RENT', 'SHORT_LET'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "discoveries"
  ADD COLUMN IF NOT EXISTS "employment_type" "EmploymentType",
  ADD COLUMN IF NOT EXISTS "experience_level" "ExperienceLevel",
  ADD COLUMN IF NOT EXISTS "salary_min" DECIMAL(12, 2),
  ADD COLUMN IF NOT EXISTS "salary_max" DECIMAL(12, 2),
  ADD COLUMN IF NOT EXISTS "requirements" TEXT,
  ADD COLUMN IF NOT EXISTS "property_type" "PropertyType",
  ADD COLUMN IF NOT EXISTS "listing_type" "PropertyListingType",
  ADD COLUMN IF NOT EXISTS "bedrooms" INTEGER,
  ADD COLUMN IF NOT EXISTS "bathrooms" INTEGER,
  ADD COLUMN IF NOT EXISTS "features" TEXT;

CREATE INDEX IF NOT EXISTS "discoveries_employment_type_idx"
  ON "discoveries"("employment_type");

CREATE INDEX IF NOT EXISTS "discoveries_property_type_listing_type_idx"
  ON "discoveries"("property_type", "listing_type");
