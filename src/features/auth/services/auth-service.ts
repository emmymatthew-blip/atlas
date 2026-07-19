/**
 * Auth service — Supabase Auth owns credentials.
 * Application tables only store public profile data linked by auth user id.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncPublicUserFast } from "@/lib/auth-sync-fast";
import {
  signInSchema,
  signUpSchema,
  type SignInInput,
  type SignUpInput,
} from "@/features/auth/schemas";
import { formatAuthError } from "@/features/auth/utils/auth-errors";
import { fail, ok, type ServiceResult } from "@/services";

/**
 * Email auto-confirm (admin createUser path).
 * - Production: only when AUTH_AUTO_CONFIRM=1 (explicit opt-in).
 * - Non-production: on by default for local DX; set AUTH_AUTO_CONFIRM=0 to test confirm flow.
 */
function shouldAutoConfirmEmail() {
  if (process.env.AUTH_AUTO_CONFIRM === "1") return true;
  if (process.env.AUTH_AUTO_CONFIRM === "0") return false;
  return process.env.NODE_ENV !== "production";
}

export type AuthActionResult = {
  userId: string;
  sessionEstablished: boolean;
  emailConfirmationRequired: boolean;
};

type AuthServiceOptions = {
  supabase?: SupabaseClient;
};

async function getClient(options?: AuthServiceOptions) {
  if (options?.supabase) return options.supabase;
  const { createClient } = await import("@/lib/supabase/server");
  return createClient();
}

/**
 * Development-friendly signup: admin createUser (confirmed) + password sign-in.
 * Avoids email-confirm + rate-limit dead-ends while building locally.
 */
async function signUpWithAdmin(
  input: SignInInput & { displayName?: string },
  supabase: SupabaseClient,
): Promise<ServiceResult<AuthActionResult>> {
  const admin = createAdminClient();

  const created = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      display_name: input.displayName,
    },
  });

  if (created.error || !created.data.user) {
    return fail(
      formatAuthError(created.error?.message, "Sign up failed."),
      "AUTH_SIGNUP_FAILED",
    );
  }

  const userId = created.data.user.id;
  const email = created.data.user.email ?? input.email;

  try {
    await syncPublicUserFast({
      id: userId,
      email,
      displayName: input.displayName,
    });
  } catch (syncError) {
    return fail(
      formatAuthError(
        syncError instanceof Error
          ? syncError.message
          : "Account created in Auth, but profile sync failed.",
        "Profile sync failed after signup.",
      ),
      "AUTH_PROFILE_SYNC_FAILED",
    );
  }

  const signedIn = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (signedIn.error || !signedIn.data.session) {
    return fail(
      formatAuthError(
        signedIn.error?.message,
        "Account created, but automatic sign-in failed. Try signing in.",
      ),
      "AUTH_SIGNIN_FAILED",
    );
  }

  return ok({
    userId,
    sessionEstablished: true,
    emailConfirmationRequired: false,
  });
}

export async function signUp(
  raw: SignUpInput,
  options?: AuthServiceOptions,
): Promise<ServiceResult<AuthActionResult>> {
  const input = signUpSchema.parse(raw);

  try {
    const supabase = await getClient(options);

    if (shouldAutoConfirmEmail()) {
      return signUpWithAdmin(input, supabase);
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          display_name: input.displayName,
        },
      },
    });

    if (error || !data.user) {
      return fail(
        formatAuthError(error?.message, "Sign up failed."),
        "AUTH_SIGNUP_FAILED",
      );
    }

    if (!data.user.identities || data.user.identities.length === 0) {
      return fail(
        formatAuthError("User already registered"),
        "AUTH_SIGNUP_FAILED",
      );
    }

    const email = data.user.email ?? input.email;

    try {
      await syncPublicUserFast({
        id: data.user.id,
        email,
        displayName: input.displayName,
      });
    } catch (syncError) {
      return fail(
        formatAuthError(
          syncError instanceof Error
            ? syncError.message
            : "Account created in Auth, but profile sync failed.",
          "Profile sync failed after signup.",
        ),
        "AUTH_PROFILE_SYNC_FAILED",
      );
    }

    const sessionEstablished = Boolean(data.session);

    return ok({
      userId: data.user.id,
      sessionEstablished,
      emailConfirmationRequired: !sessionEstablished,
    });
  } catch (error) {
    return fail(
      formatAuthError(
        error instanceof Error ? error.message : null,
        "Sign up failed.",
      ),
      "AUTH_SIGNUP_FAILED",
    );
  }
}

export async function signIn(
  raw: SignInInput,
  options?: AuthServiceOptions,
): Promise<ServiceResult<AuthActionResult>> {
  const input = signInSchema.parse(raw);

  try {
    const supabase = await getClient(options);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (error || !data.user) {
      return fail(
        formatAuthError(error?.message, "Sign in failed."),
        "AUTH_SIGNIN_FAILED",
      );
    }

    const email = data.user.email ?? input.email;

    try {
      await syncPublicUserFast({
        id: data.user.id,
        email,
        displayName:
          typeof data.user.user_metadata?.display_name === "string"
            ? data.user.user_metadata.display_name
            : undefined,
      });
    } catch (syncError) {
      return fail(
        formatAuthError(
          syncError instanceof Error
            ? syncError.message
            : "Signed in, but profile sync failed.",
          "Profile sync failed after sign-in.",
        ),
        "AUTH_PROFILE_SYNC_FAILED",
      );
    }

    return ok({
      userId: data.user.id,
      sessionEstablished: Boolean(data.session),
      emailConfirmationRequired: false,
    });
  } catch (error) {
    return fail(
      formatAuthError(
        error instanceof Error ? error.message : null,
        "Sign in failed.",
      ),
      "AUTH_SIGNIN_FAILED",
    );
  }
}

export async function signOut(
  options?: AuthServiceOptions,
): Promise<ServiceResult<{ signedOut: true }>> {
  try {
    const supabase = await getClient(options);
    const { error } = await supabase.auth.signOut();

    if (error) {
      return fail(formatAuthError(error.message), "AUTH_SIGNOUT_FAILED");
    }

    return ok({ signedOut: true });
  } catch (error) {
    return fail(
      formatAuthError(
        error instanceof Error ? error.message : null,
        "Sign out failed.",
      ),
      "AUTH_SIGNOUT_FAILED",
    );
  }
}
