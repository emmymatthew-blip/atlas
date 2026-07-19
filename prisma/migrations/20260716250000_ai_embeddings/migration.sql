-- Milestone 11: AI embeddings + enrichment + job queue
-- pgvector is optional; JSON vectors remain the portable runtime path.

CREATE EXTENSION IF NOT EXISTS vector;

DO $$ BEGIN
  CREATE TYPE "AiJobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "AiJobType" AS ENUM ('ENRICH_DISCOVERY', 'EMBED_USER', 'MODERATE_DISCOVERY');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "content_embeddings" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "discovery_id" UUID NOT NULL,
  "model" TEXT NOT NULL DEFAULT 'local-hash-v1',
  "dimensions" INTEGER NOT NULL DEFAULT 384,
  "vector" JSONB NOT NULL,
  "embedding" vector(384),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "content_embeddings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "content_embeddings_discovery_id_key"
  ON "content_embeddings"("discovery_id");
CREATE INDEX IF NOT EXISTS "content_embeddings_model_idx"
  ON "content_embeddings"("model");

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'content_embeddings_discovery_id_fkey'
  ) THEN
    ALTER TABLE "content_embeddings"
      ADD CONSTRAINT "content_embeddings_discovery_id_fkey"
      FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "user_embeddings" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "model" TEXT NOT NULL DEFAULT 'local-hash-v1',
  "dimensions" INTEGER NOT NULL DEFAULT 384,
  "vector" JSONB NOT NULL,
  "embedding" vector(384),
  "preferences" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_embeddings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_embeddings_user_id_key"
  ON "user_embeddings"("user_id");

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_embeddings_user_id_fkey'
  ) THEN
    ALTER TABLE "user_embeddings"
      ADD CONSTRAINT "user_embeddings_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "discovery_enrichments" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "discovery_id" UUID NOT NULL,
  "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "related_categories" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "quality_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "spam_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "unsafe_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "duplicate_of_id" UUID,
  "moderation_flags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "model" TEXT,
  "processed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "discovery_enrichments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "discovery_enrichments_discovery_id_key"
  ON "discovery_enrichments"("discovery_id");
CREATE INDEX IF NOT EXISTS "discovery_enrichments_quality_score_idx"
  ON "discovery_enrichments"("quality_score");
CREATE INDEX IF NOT EXISTS "discovery_enrichments_spam_score_idx"
  ON "discovery_enrichments"("spam_score");

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'discovery_enrichments_discovery_id_fkey'
  ) THEN
    ALTER TABLE "discovery_enrichments"
      ADD CONSTRAINT "discovery_enrichments_discovery_id_fkey"
      FOREIGN KEY ("discovery_id") REFERENCES "discoveries"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "ai_jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "type" "AiJobType" NOT NULL,
  "payload" JSONB NOT NULL,
  "status" "AiJobStatus" NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "last_error" TEXT,
  "run_after" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completed_at" TIMESTAMP(3),
  CONSTRAINT "ai_jobs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_jobs_status_run_after_idx"
  ON "ai_jobs"("status", "run_after");
CREATE INDEX IF NOT EXISTS "ai_jobs_type_status_idx"
  ON "ai_jobs"("type", "status");

-- Optional HNSW index when pgvector is present (no-op if embedding stays null)
DO $$ BEGIN
  CREATE INDEX IF NOT EXISTS content_embeddings_embedding_hnsw_idx
    ON content_embeddings
    USING hnsw (embedding vector_cosine_ops);
EXCEPTION WHEN undefined_object OR feature_not_supported OR invalid_parameter_value THEN
  NULL;
END $$;
