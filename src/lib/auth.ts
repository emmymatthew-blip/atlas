/**
 * Atlas authentication helpers
 *
 * Supabase Auth owns identity/credentials.
 * public.users / public.profiles are application data linked by auth user id.
 */

import { createClient as createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { prisma } from "@/lib/prisma";
import type { User as AtlasUser, Profile } from "@/generated/prisma/client";
import type { UserRole } from "@/generated/prisma/enums";

export type AuthUser = {
  id: string;
  email: string | undefined;
};

export type SessionUser = AtlasUser & {
  profile: Profile | null;
};

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "UNAUTHENTICATED"
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "NOT_CREATOR" = "UNAUTHENTICATED",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/** Returns the Supabase auth user for the current request, or null. */
export async function getAuthUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return null;
    }

    return {
      id: data.user.id,
      email: data.user.email,
    };
  } catch {
    return null;
  }
}

/**
 * Returns the public User (+ Profile) for the current session.
 * Does not create rows — use ensurePublicUser after signup if trigger is unavailable.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const authUser = await getAuthUser();
  if (!authUser) {
    return null;
  }

  const user = await prisma.user.findFirst({
    where: { id: authUser.id, deletedAt: null },
    include: { profile: true },
  });

  return user;
}

/** Requires a valid Supabase session. Throws AuthError if missing. */
export async function requireAuth(): Promise<AuthUser> {
  const authUser = await getAuthUser();
  if (!authUser) {
    throw new AuthError("Authentication required.", "UNAUTHENTICATED");
  }
  return authUser;
}

/** Requires a public User row for the authenticated session. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("User profile not found.", "NOT_FOUND");
  }
  return user;
}

/** Requires one of the given roles. */
export async function requireRole(
  roles: UserRole[],
): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    throw new AuthError("Insufficient permissions.", "FORBIDDEN");
  }
  return user;
}

/**
 * Upsert public.users + profiles for a known auth identity.
 * Safe without an active cookie session (e.g. email-confirm signup).
 * Never stores passwords — Prisma uses the service DB connection.
 */
export async function syncPublicUser(input: {
  id: string;
  email: string;
  displayName?: string | null;
}): Promise<SessionUser> {
  const displayName =
    input.displayName?.trim() ||
    input.email.split("@")[0] ||
    "Explorer";

  const existing = await prisma.user.findUnique({
    where: { id: input.id },
    select: { deletedAt: true, status: true },
  });
  if (
    existing?.deletedAt ||
    existing?.status === "SUSPENDED" ||
    existing?.status === "DELETED"
  ) {
    throw new AuthError(
      "This account has been deactivated.",
      "FORBIDDEN",
    );
  }

  const user = await prisma.user.upsert({
    where: { id: input.id },
    create: {
      id: input.id,
      email: input.email,
      profile: {
        create: {
          displayName,
          interests: [],
        },
      },
    },
    update: {
      email: input.email,
      // Do not clear deletedAt / force ACTIVE — soft-deleted accounts stay blocked.
    },
    include: { profile: true },
  });

  if (!user.profile) {
    await prisma.profile.create({
      data: {
        userId: user.id,
        displayName,
        interests: [],
      },
    });

    return prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      include: { profile: true },
    });
  }

  return user;
}

/**
 * Ensures public.users + profiles exist for the current session user.
 * Used when the auth.users trigger is not yet applied, or for recovery.
 * Never stores passwords.
 */
export async function ensurePublicUser(input?: {
  displayName?: string;
}): Promise<SessionUser> {
  const authUser = await requireAuth();

  if (!authUser.email) {
    throw new AuthError("Authenticated user is missing an email.", "FORBIDDEN");
  }

  return syncPublicUser({
    id: authUser.id,
    email: authUser.email,
    displayName: input?.displayName,
  });
}
