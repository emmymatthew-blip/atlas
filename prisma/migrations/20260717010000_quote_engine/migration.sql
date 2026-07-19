-- Atlas Quote Engine — customized service pricing (no payments)

-- NotificationType
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'QUOTE_REQUEST';
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'QUOTE_RECEIVED';
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'QUOTE_ACCEPTED';

-- LeadType
ALTER TYPE "LeadType" ADD VALUE IF NOT EXISTS 'QUOTE_REQUEST';

-- Quote enums
DO $$ BEGIN
  CREATE TYPE "QuoteRequestStatus" AS ENUM (
    'DRAFT', 'SUBMITTED', 'QUOTED', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "QuoteBudgetRange" AS ENUM (
    'UNDER_50K', 'RANGE_50K_150K', 'RANGE_150K_500K', 'RANGE_500K_1M', 'OVER_1M', 'FLEXIBLE'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "QuoteStatus" AS ENUM (
    'DRAFT', 'SENT', 'VIEWED', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'WITHDRAWN'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "quote_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "customer_id" UUID NOT NULL,
  "business_id" UUID NOT NULL,
  "discovery_id" UUID,
  "category_id" UUID,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "budget_range" "QuoteBudgetRange",
  "currency" TEXT NOT NULL DEFAULT 'NGN',
  "preferred_date" TIMESTAMP(3),
  "location_text" TEXT,
  "status" "QuoteRequestStatus" NOT NULL DEFAULT 'SUBMITTED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMP(3),

  CONSTRAINT "quote_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "quote_requirements" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "quote_request_id" UUID NOT NULL,
  "question_key" TEXT NOT NULL,
  "question_label" TEXT NOT NULL,
  "answer" TEXT NOT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "quote_requirements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "quote_attachments" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "quote_request_id" UUID NOT NULL,
  "url" TEXT NOT NULL,
  "thumbnail_url" TEXT,
  "file_name" TEXT,
  "mime_type" TEXT,
  "size_bytes" INTEGER,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "quote_attachments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "quotes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "quote_request_id" UUID NOT NULL,
  "business_id" UUID NOT NULL,
  "provider_id" UUID NOT NULL,
  "amount" DECIMAL(12, 2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'NGN',
  "message" TEXT NOT NULL,
  "line_items" JSONB,
  "valid_until" TIMESTAMP(3),
  "status" "QuoteStatus" NOT NULL DEFAULT 'SENT',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMP(3),

  CONSTRAINT "quotes_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "quote_requests_customer_id_created_at_idx"
  ON "quote_requests"("customer_id", "created_at");
CREATE INDEX IF NOT EXISTS "quote_requests_business_id_status_created_at_idx"
  ON "quote_requests"("business_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "quote_requests_discovery_id_idx"
  ON "quote_requests"("discovery_id");
CREATE INDEX IF NOT EXISTS "quote_requests_status_created_at_idx"
  ON "quote_requests"("status", "created_at");

CREATE INDEX IF NOT EXISTS "quote_requirements_quote_request_id_sort_order_idx"
  ON "quote_requirements"("quote_request_id", "sort_order");

CREATE INDEX IF NOT EXISTS "quote_attachments_quote_request_id_sort_order_idx"
  ON "quote_attachments"("quote_request_id", "sort_order");

CREATE INDEX IF NOT EXISTS "quotes_quote_request_id_created_at_idx"
  ON "quotes"("quote_request_id", "created_at");
CREATE INDEX IF NOT EXISTS "quotes_business_id_status_idx"
  ON "quotes"("business_id", "status");
CREATE INDEX IF NOT EXISTS "quotes_provider_id_idx"
  ON "quotes"("provider_id");
CREATE INDEX IF NOT EXISTS "quotes_status_created_at_idx"
  ON "quotes"("status", "created_at");

DO $$ BEGIN
  ALTER TABLE "quote_requests"
    ADD CONSTRAINT "quote_requests_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quote_requests"
    ADD CONSTRAINT "quote_requests_business_id_fkey"
    FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quote_requests"
    ADD CONSTRAINT "quote_requests_discovery_id_fkey"
    FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quote_requests"
    ADD CONSTRAINT "quote_requests_category_id_fkey"
    FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quote_requirements"
    ADD CONSTRAINT "quote_requirements_quote_request_id_fkey"
    FOREIGN KEY ("quote_request_id") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quote_attachments"
    ADD CONSTRAINT "quote_attachments_quote_request_id_fkey"
    FOREIGN KEY ("quote_request_id") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quotes"
    ADD CONSTRAINT "quotes_quote_request_id_fkey"
    FOREIGN KEY ("quote_request_id") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quotes"
    ADD CONSTRAINT "quotes_business_id_fkey"
    FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "quotes"
    ADD CONSTRAINT "quotes_provider_id_fkey"
    FOREIGN KEY ("provider_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
