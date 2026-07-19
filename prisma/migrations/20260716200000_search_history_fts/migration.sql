-- Search history + PostgreSQL full-text search foundation

CREATE TABLE IF NOT EXISTS "search_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "query" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "search_history_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "search_history_user_id_created_at_idx" ON "search_history"("user_id", "created_at");
CREATE INDEX IF NOT EXISTS "search_history_query_idx" ON "search_history"("query");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'search_history_user_id_fkey'
  ) THEN
    ALTER TABLE "search_history"
      ADD CONSTRAINT "search_history_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- Full-text search vector for discoveries (MVP Postgres search)
ALTER TABLE "discoveries"
  ADD COLUMN IF NOT EXISTS "search_vector" tsvector;

UPDATE "discoveries" d
SET "search_vector" =
  setweight(to_tsvector('english', coalesce(d."title", '')), 'A') ||
  setweight(to_tsvector('english', coalesce(d."description", '')), 'B')
WHERE d."search_vector" IS NULL;

CREATE INDEX IF NOT EXISTS "discoveries_search_vector_idx"
  ON "discoveries" USING GIN ("search_vector");

CREATE OR REPLACE FUNCTION discoveries_search_vector_update()
RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.description, '')), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS discoveries_search_vector_trigger ON "discoveries";
CREATE TRIGGER discoveries_search_vector_trigger
  BEFORE INSERT OR UPDATE OF title, description ON "discoveries"
  FOR EACH ROW
  EXECUTE FUNCTION discoveries_search_vector_update();
