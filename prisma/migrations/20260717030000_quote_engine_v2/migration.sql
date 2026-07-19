-- Atlas Quote Engine v2 — SERVICE discovery workflow
-- Early product: recreate quote tables to match milestone schema.

DROP TABLE IF EXISTS "quote_requirements" CASCADE;
DROP TABLE IF EXISTS "quote_answers" CASCADE;
DROP TABLE IF EXISTS "quote_attachments" CASCADE;
DROP TABLE IF EXISTS "quotes" CASCADE;
DROP TABLE IF EXISTS "quote_questions" CASCADE;
DROP TABLE IF EXISTS "quote_requests" CASCADE;

DROP TYPE IF EXISTS "QuoteRequestStatus" CASCADE;
DROP TYPE IF EXISTS "QuoteBudgetRange" CASCADE;
DROP TYPE IF EXISTS "QuoteStatus" CASCADE;
DROP TYPE IF EXISTS "QuoteWorkflowStatus" CASCADE;
DROP TYPE IF EXISTS "QuoteAttachmentType" CASCADE;
DROP TYPE IF EXISTS "QuoteQuestionInputType" CASCADE;
DROP TYPE IF EXISTS "QuoteProposalStatus" CASCADE;

DO $$ BEGIN
  ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'QUOTE_DECLINED';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TYPE "QuoteWorkflowStatus" AS ENUM (
  'REQUESTED',
  'VIEWED',
  'QUOTE_SENT',
  'CUSTOMER_ACCEPTED',
  'CUSTOMER_DECLINED',
  'EXPIRED',
  'COMPLETED'
);

CREATE TYPE "QuoteAttachmentType" AS ENUM ('IMAGE', 'DOCUMENT');

CREATE TYPE "QuoteQuestionInputType" AS ENUM ('TEXT', 'TEXTAREA', 'SELECT', 'NUMBER');

CREATE TYPE "QuoteProposalStatus" AS ENUM (
  'DRAFT',
  'SENT',
  'ACCEPTED',
  'DECLINED',
  'WITHDRAWN',
  'EXPIRED'
);

CREATE TABLE "quote_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "customer_id" UUID NOT NULL,
  "provider_id" UUID NOT NULL,
  "business_id" UUID,
  "discovery_id" UUID NOT NULL,
  "service_category_id" UUID,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "project_date" TIMESTAMP(3),
  "location_id" UUID,
  "location_text" TEXT,
  "timeline" TEXT,
  "budget_min" DECIMAL(12, 2),
  "budget_max" DECIMAL(12, 2),
  "budget_label" TEXT,
  "currency" TEXT NOT NULL DEFAULT 'NGN',
  "status" "QuoteWorkflowStatus" NOT NULL DEFAULT 'REQUESTED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMP(3),
  CONSTRAINT "quote_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quote_questions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "category_slug" TEXT,
  "question_key" TEXT NOT NULL,
  "question_label" TEXT NOT NULL,
  "input_type" "QuoteQuestionInputType" NOT NULL DEFAULT 'TEXT',
  "options" JSONB,
  "placeholder" TEXT,
  "required" BOOLEAN NOT NULL DEFAULT false,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "quote_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quote_answers" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "quote_request_id" UUID NOT NULL,
  "question_id" UUID,
  "question_key" TEXT NOT NULL,
  "question_label" TEXT NOT NULL,
  "answer" TEXT NOT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "quote_answers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quote_attachments" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "quote_request_id" UUID NOT NULL,
  "url" TEXT NOT NULL,
  "type" "QuoteAttachmentType" NOT NULL DEFAULT 'IMAGE',
  "thumbnail_url" TEXT,
  "file_name" TEXT,
  "mime_type" TEXT,
  "size_bytes" INTEGER,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "quote_attachments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quotes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "quote_request_id" UUID NOT NULL,
  "provider_id" UUID NOT NULL,
  "business_id" UUID,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "subtotal" DECIMAL(12, 2) NOT NULL,
  "discount" DECIMAL(12, 2),
  "total" DECIMAL(12, 2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'NGN',
  "line_items" JSONB,
  "notes" TEXT,
  "valid_until" TIMESTAMP(3),
  "status" "QuoteProposalStatus" NOT NULL DEFAULT 'SENT',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMP(3),
  CONSTRAINT "quotes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "quote_questions_category_slug_question_key_key"
  ON "quote_questions"("category_slug", "question_key");
CREATE INDEX "quote_questions_category_slug_sort_order_idx"
  ON "quote_questions"("category_slug", "sort_order");
CREATE INDEX "quote_questions_active_idx" ON "quote_questions"("active");

CREATE INDEX "quote_requests_customer_id_created_at_idx" ON "quote_requests"("customer_id", "created_at");
CREATE INDEX "quote_requests_provider_id_status_created_at_idx" ON "quote_requests"("provider_id", "status", "created_at");
CREATE INDEX "quote_requests_business_id_status_created_at_idx" ON "quote_requests"("business_id", "status", "created_at");
CREATE INDEX "quote_requests_discovery_id_idx" ON "quote_requests"("discovery_id");
CREATE INDEX "quote_requests_status_created_at_idx" ON "quote_requests"("status", "created_at");

CREATE INDEX "quote_answers_quote_request_id_sort_order_idx" ON "quote_answers"("quote_request_id", "sort_order");
CREATE INDEX "quote_attachments_quote_request_id_sort_order_idx" ON "quote_attachments"("quote_request_id", "sort_order");
CREATE INDEX "quotes_quote_request_id_created_at_idx" ON "quotes"("quote_request_id", "created_at");
CREATE INDEX "quotes_provider_id_status_idx" ON "quotes"("provider_id", "status");
CREATE INDEX "quotes_business_id_status_idx" ON "quotes"("business_id", "status");
CREATE INDEX "quotes_status_created_at_idx" ON "quotes"("status", "created_at");

ALTER TABLE "quote_requests"
  ADD CONSTRAINT "quote_requests_customer_id_fkey"
  FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quote_requests"
  ADD CONSTRAINT "quote_requests_provider_id_fkey"
  FOREIGN KEY ("provider_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quote_requests"
  ADD CONSTRAINT "quote_requests_business_id_fkey"
  FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "quote_requests"
  ADD CONSTRAINT "quote_requests_discovery_id_fkey"
  FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quote_requests"
  ADD CONSTRAINT "quote_requests_service_category_id_fkey"
  FOREIGN KEY ("service_category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "quote_requests"
  ADD CONSTRAINT "quote_requests_location_id_fkey"
  FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "quote_answers"
  ADD CONSTRAINT "quote_answers_quote_request_id_fkey"
  FOREIGN KEY ("quote_request_id") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quote_answers"
  ADD CONSTRAINT "quote_answers_question_id_fkey"
  FOREIGN KEY ("question_id") REFERENCES "quote_questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "quote_attachments"
  ADD CONSTRAINT "quote_attachments_quote_request_id_fkey"
  FOREIGN KEY ("quote_request_id") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "quotes"
  ADD CONSTRAINT "quotes_quote_request_id_fkey"
  FOREIGN KEY ("quote_request_id") REFERENCES "quote_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quotes"
  ADD CONSTRAINT "quotes_provider_id_fkey"
  FOREIGN KEY ("provider_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quotes"
  ADD CONSTRAINT "quotes_business_id_fkey"
  FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
