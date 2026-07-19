-- Atlas RLS + auth sync (Milestone 2)
-- Apply after init schema. Safe on Supabase PostgreSQL.
--
-- Notes:
-- - auth.uid() is provided by Supabase Auth
-- - public.users.id must equal auth.users.id
-- - Prisma/service-role connections bypass RLS

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helper: current auth user id
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Helper: is business owner of a business row
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_business_owner(business_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.businesses b
    WHERE b.id = business_uuid
      AND b.owner_id = auth.uid()
      AND b.deleted_at IS NULL
  );
$$;

-- ---------------------------------------------------------------------------
-- Auto-create public.users + profiles when auth.users is created
-- (Supabase only — requires auth schema)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, role, status, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    'USER',
    'ACTIVE',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.profiles (id, user_id, display_name, interests, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    '{}',
    NOW(),
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Enable RLS
-- ---------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
CREATE POLICY users_select_own_or_public
  ON public.users FOR SELECT
  USING (
    deleted_at IS NULL
    AND (id = auth.uid() OR status = 'ACTIVE')
  );

CREATE POLICY users_update_own
  ON public.users FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Inserts come from auth trigger (security definer) or service role

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
CREATE POLICY profiles_select_all
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY profiles_insert_own
  ON public.profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- locations / places / categories (public read)
-- ---------------------------------------------------------------------------
CREATE POLICY locations_select_all
  ON public.locations FOR SELECT
  USING (true);

CREATE POLICY places_select_public
  ON public.places FOR SELECT
  USING (deleted_at IS NULL);

CREATE POLICY categories_select_all
  ON public.categories FOR SELECT
  USING (true);

-- Writes to taxonomy / geo managed by service role / admin for MVP

-- ---------------------------------------------------------------------------
-- businesses
-- ---------------------------------------------------------------------------
CREATE POLICY businesses_select_public
  ON public.businesses FOR SELECT
  USING (deleted_at IS NULL);

CREATE POLICY businesses_insert_own
  ON public.businesses FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY businesses_update_own
  ON public.businesses FOR UPDATE
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY businesses_delete_own
  ON public.businesses FOR DELETE
  USING (owner_id = auth.uid());

-- ---------------------------------------------------------------------------
-- business_events
-- ---------------------------------------------------------------------------
ALTER TABLE public.business_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY business_events_select_owner
  ON public.business_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = business_id AND b.owner_id = auth.uid()
    )
  );

CREATE POLICY business_events_insert_authenticated
  ON public.business_events FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND (
      user_id IS NULL
      OR user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- discoveries
-- ---------------------------------------------------------------------------
CREATE POLICY discoveries_select_public_or_own
  ON public.discoveries FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      creator_id = auth.uid()
      OR (
        status = 'PUBLISHED'
        AND visibility = 'PUBLIC'
      )
    )
  );

CREATE POLICY discoveries_insert_own
  ON public.discoveries FOR INSERT
  WITH CHECK (
    creator_id = auth.uid()
    AND (
      business_id IS NULL
      OR public.is_business_owner(business_id)
    )
  );

CREATE POLICY discoveries_update_own
  ON public.discoveries FOR UPDATE
  USING (
    creator_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
  )
  WITH CHECK (
    creator_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
  );

CREATE POLICY discoveries_delete_own
  ON public.discoveries FOR DELETE
  USING (
    creator_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
  );

-- ---------------------------------------------------------------------------
-- media
-- ---------------------------------------------------------------------------
CREATE POLICY media_select_via_discovery
  ON public.media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.discoveries d
      WHERE d.id = media.discovery_id
        AND d.deleted_at IS NULL
        AND (
          d.creator_id = auth.uid()
          OR (d.status = 'PUBLISHED' AND d.visibility = 'PUBLIC')
        )
    )
  );

CREATE POLICY media_insert_own_discovery
  ON public.media FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.discoveries d
      WHERE d.id = discovery_id
        AND (
          d.creator_id = auth.uid()
          OR (d.business_id IS NOT NULL AND public.is_business_owner(d.business_id))
        )
    )
  );

CREATE POLICY media_update_own_discovery
  ON public.media FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.discoveries d
      WHERE d.id = media.discovery_id
        AND (
          d.creator_id = auth.uid()
          OR (d.business_id IS NOT NULL AND public.is_business_owner(d.business_id))
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.discoveries d
      WHERE d.id = discovery_id
        AND (
          d.creator_id = auth.uid()
          OR (d.business_id IS NOT NULL AND public.is_business_owner(d.business_id))
        )
    )
  );

CREATE POLICY media_delete_own_discovery
  ON public.media FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.discoveries d
      WHERE d.id = media.discovery_id
        AND (
          d.creator_id = auth.uid()
          OR (d.business_id IS NOT NULL AND public.is_business_owner(d.business_id))
        )
    )
  );

-- ---------------------------------------------------------------------------
-- interactions
-- ---------------------------------------------------------------------------
CREATE POLICY interactions_select_own
  ON public.interactions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY interactions_insert_own
  ON public.interactions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY interactions_delete_own
  ON public.interactions FOR DELETE
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- collections
-- ---------------------------------------------------------------------------
CREATE POLICY collections_select_own
  ON public.collections FOR SELECT
  USING (user_id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY collections_insert_own
  ON public.collections FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY collections_update_own
  ON public.collections FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY collections_delete_own
  ON public.collections FOR DELETE
  USING (user_id = auth.uid());

CREATE POLICY collection_items_select_own
  ON public.collection_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.collections c
      WHERE c.id = collection_id AND c.user_id = auth.uid()
    )
  );

CREATE POLICY collection_items_insert_own
  ON public.collection_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.collections c
      WHERE c.id = collection_id AND c.user_id = auth.uid()
    )
  );

CREATE POLICY collection_items_delete_own
  ON public.collection_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.collections c
      WHERE c.id = collection_id AND c.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- follows
-- ---------------------------------------------------------------------------
CREATE POLICY follows_select_own
  ON public.follows FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY follows_insert_own
  ON public.follows FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY follows_delete_own
  ON public.follows FOR DELETE
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- search_history
-- ---------------------------------------------------------------------------
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY search_history_select_own
  ON public.search_history FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY search_history_insert_own
  ON public.search_history FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY search_history_delete_own
  ON public.search_history FOR DELETE
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- saved_items
-- ---------------------------------------------------------------------------
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY saved_items_select_own
  ON public.saved_items FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY saved_items_insert_own
  ON public.saved_items FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY saved_items_delete_own
  ON public.saved_items FOR DELETE
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_select_own
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY notifications_update_own
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY notifications_delete_own
  ON public.notifications FOR DELETE
  USING (user_id = auth.uid());

-- Inserts typically via service role / server; allow own inserts for edge cases
CREATE POLICY notifications_insert_own
  ON public.notifications FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- notification_preferences
-- ---------------------------------------------------------------------------
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY notification_preferences_select_own
  ON public.notification_preferences FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY notification_preferences_insert_own
  ON public.notification_preferences FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY notification_preferences_update_own
  ON public.notification_preferences FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- reports (users insert own; admins manage via service role)
-- ---------------------------------------------------------------------------
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY reports_select_own
  ON public.reports FOR SELECT
  USING (reporter_id = auth.uid());

CREATE POLICY reports_insert_own
  ON public.reports FOR INSERT
  WITH CHECK (reporter_id = auth.uid());

-- ---------------------------------------------------------------------------
-- audit_logs (service role / admin APIs only — no direct client policies)
-- ---------------------------------------------------------------------------
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- quote_requests (customer + provider of SERVICE discovery)
-- ---------------------------------------------------------------------------
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY quote_requests_select_participant
  ON public.quote_requests FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      customer_id = auth.uid()
      OR provider_id = auth.uid()
      OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
    )
  );

CREATE POLICY quote_requests_insert_own
  ON public.quote_requests FOR INSERT
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY quote_requests_update_participant
  ON public.quote_requests FOR UPDATE
  USING (
    customer_id = auth.uid()
    OR provider_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
  )
  WITH CHECK (
    customer_id = auth.uid()
    OR provider_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
  );

CREATE POLICY quote_requests_delete_own
  ON public.quote_requests FOR DELETE
  USING (customer_id = auth.uid());

-- ---------------------------------------------------------------------------
-- quote_questions (public read of active templates)
-- ---------------------------------------------------------------------------
ALTER TABLE public.quote_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY quote_questions_select_active
  ON public.quote_questions FOR SELECT
  USING (active = true);

-- ---------------------------------------------------------------------------
-- quote_answers
-- ---------------------------------------------------------------------------
ALTER TABLE public.quote_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY quote_answers_select_participant
  ON public.quote_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quote_requests qr
      WHERE qr.id = quote_request_id
        AND qr.deleted_at IS NULL
        AND (
          qr.customer_id = auth.uid()
          OR qr.provider_id = auth.uid()
          OR (qr.business_id IS NOT NULL AND public.is_business_owner(qr.business_id))
        )
    )
  );

CREATE POLICY quote_answers_insert_customer
  ON public.quote_answers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quote_requests qr
      WHERE qr.id = quote_request_id
        AND qr.customer_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- quote_attachments
-- ---------------------------------------------------------------------------
ALTER TABLE public.quote_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY quote_attachments_select_participant
  ON public.quote_attachments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quote_requests qr
      WHERE qr.id = quote_request_id
        AND qr.deleted_at IS NULL
        AND (
          qr.customer_id = auth.uid()
          OR qr.provider_id = auth.uid()
          OR (qr.business_id IS NOT NULL AND public.is_business_owner(qr.business_id))
        )
    )
  );

CREATE POLICY quote_attachments_insert_customer
  ON public.quote_attachments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quote_requests qr
      WHERE qr.id = quote_request_id
        AND qr.customer_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- quotes (provider creates; customer + provider participate)
-- ---------------------------------------------------------------------------
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY quotes_select_participant
  ON public.quotes FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      provider_id = auth.uid()
      OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
      OR EXISTS (
        SELECT 1 FROM public.quote_requests qr
        WHERE qr.id = quote_request_id
          AND qr.customer_id = auth.uid()
          AND qr.deleted_at IS NULL
      )
    )
  );

CREATE POLICY quotes_insert_provider
  ON public.quotes FOR INSERT
  WITH CHECK (
    provider_id = auth.uid()
    AND (
      business_id IS NULL
      OR public.is_business_owner(business_id)
    )
  );

CREATE POLICY quotes_update_participant
  ON public.quotes FOR UPDATE
  USING (
    provider_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
    OR EXISTS (
      SELECT 1 FROM public.quote_requests qr
      WHERE qr.id = quote_request_id
        AND qr.customer_id = auth.uid()
    )
  )
  WITH CHECK (
    provider_id = auth.uid()
    OR (business_id IS NOT NULL AND public.is_business_owner(business_id))
    OR EXISTS (
      SELECT 1 FROM public.quote_requests qr
      WHERE qr.id = quote_request_id
        AND qr.customer_id = auth.uid()
    )
  );
