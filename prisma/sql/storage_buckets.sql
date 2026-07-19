-- Atlas Supabase Storage buckets (run in Supabase SQL editor or CLI)
-- Public read for discovery/business media; authenticated write.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'discoveries',
    'discoveries',
    true,
    52428800,
    ARRAY[
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'video/mp4',
      'video/webm',
      'video/quicktime'
    ]
  ),
  (
    'businesses',
    'businesses',
    true,
    20971520,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'avatars',
    'avatars',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read
CREATE POLICY IF NOT EXISTS "Public read discoveries media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'discoveries');

CREATE POLICY IF NOT EXISTS "Public read businesses media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'businesses');

CREATE POLICY IF NOT EXISTS "Public read avatars media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

-- Authenticated uploads into own folder prefix: {user_id}/...
CREATE POLICY IF NOT EXISTS "Auth upload discoveries media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'discoveries'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY IF NOT EXISTS "Auth update own discoveries media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'discoveries'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY IF NOT EXISTS "Auth delete own discoveries media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'discoveries'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY IF NOT EXISTS "Auth upload businesses media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'businesses'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY IF NOT EXISTS "Auth upload avatars media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
