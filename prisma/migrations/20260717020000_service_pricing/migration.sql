-- Service Discovery pricing + quote-ready foundation

DO $$ BEGIN
  CREATE TYPE "PricingType" AS ENUM ('FIXED_PRICE', 'STARTING_FROM', 'REQUEST_QUOTE');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "discoveries"
  ADD COLUMN IF NOT EXISTS "pricing_type" "PricingType",
  ADD COLUMN IF NOT EXISTS "quote_enabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "starting_price" DECIMAL(12, 2);

CREATE INDEX IF NOT EXISTS "discoveries_pricing_type_idx" ON "discoveries"("pricing_type");
CREATE INDEX IF NOT EXISTS "discoveries_quote_enabled_idx" ON "discoveries"("quote_enabled");
