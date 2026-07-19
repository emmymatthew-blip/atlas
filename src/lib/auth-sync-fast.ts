import { getPgPool } from "@/lib/pg-pool";

/**
 * Fast path for auth signup/signin — raw SQL upsert of public.users + profiles.
 * Avoids slow Prisma round-trips on the critical auth response path.
 * Never stores passwords.
 */
export async function syncPublicUserFast(input: {
  id: string;
  email: string;
  displayName?: string | null;
}) {
  const displayName =
    input.displayName?.trim() || input.email.split("@")[0] || "Explorer";
  const pool = getPgPool();

  await pool.query(
    `
    INSERT INTO users (id, email, role, status, created_at, updated_at)
    VALUES ($1::uuid, $2, 'USER', 'ACTIVE', NOW(), NOW())
    ON CONFLICT (id) DO UPDATE
      SET email = EXCLUDED.email,
          deleted_at = NULL,
          status = 'ACTIVE',
          updated_at = NOW()
    `,
    [input.id, input.email],
  );

  await pool.query(
    `
    INSERT INTO profiles (id, user_id, display_name, interests, created_at, updated_at)
    VALUES (gen_random_uuid(), $1::uuid, $2, '{}', NOW(), NOW())
    ON CONFLICT (user_id) DO UPDATE
      SET display_name = COALESCE(NULLIF(profiles.display_name, ''), EXCLUDED.display_name),
          updated_at = NOW()
    `,
    [input.id, displayName],
  );
}
