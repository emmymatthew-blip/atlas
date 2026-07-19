import { NextResponse } from "next/server";
import { signIn, signUp, signOut } from "@/features/auth";
import { signInSchema, signUpSchema } from "@/features/auth/schemas";
import { toAuthApiError } from "@/features/auth/utils/auth-errors";
import { trackServerEvent, identifyServerUser } from "@/features/analytics/server";
import { createRouteHandlerSupabase } from "@/lib/supabase/route-handler";
import { ZodError } from "zod";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        toAuthApiError("Invalid JSON body.", "INVALID_BODY"),
        { status: 400 },
      );
    }

    const { supabase, json } = await createRouteHandlerSupabase();
    const action = (body as { action?: string }).action;

    if (action === "signup") {
      const input = signUpSchema.parse(body);
      const result = await signUp(input, { supabase });

      if (!result.success) {
        return json(toAuthApiError(result.error, result.code), { status: 400 });
      }

      void identifyServerUser({ distinctId: result.data.userId });
      void trackServerEvent({
        event: "signup_completed",
        distinctId: result.data.userId,
        properties: { source: "auth_api" },
      });

      return json(
        {
          success: true,
          data: {
            userId: result.data.userId,
            sessionEstablished: Boolean(result.data.sessionEstablished),
            emailConfirmationRequired: Boolean(
              result.data.emailConfirmationRequired,
            ),
          },
        },
        { status: 201 },
      );
    }

    if (action === "signin") {
      const input = signInSchema.parse(body);
      const result = await signIn(input, { supabase });

      if (!result.success) {
        return json(toAuthApiError(result.error, result.code), { status: 401 });
      }

      void identifyServerUser({ distinctId: result.data.userId });
      void trackServerEvent({
        event: "login_completed",
        distinctId: result.data.userId,
        properties: { source: "auth_api" },
      });

      return json(
        {
          success: true,
          data: {
            userId: result.data.userId,
            sessionEstablished: Boolean(result.data.sessionEstablished),
            emailConfirmationRequired: Boolean(
              result.data.emailConfirmationRequired,
            ),
          },
        },
        { status: 200 },
      );
    }

    if (action === "signout") {
      const result = await signOut({ supabase });
      if (!result.success) {
        return json(toAuthApiError(result.error, result.code), { status: 400 });
      }
      return json({ success: true, data: { signedOut: true } }, { status: 200 });
    }

    return json(
      toAuthApiError(
        "Unsupported action. Use signup | signin | signout.",
        "INVALID_ACTION",
      ),
      { status: 400 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0]?.message;
      return NextResponse.json(
        {
          success: false,
          error: {
            message: firstIssue
              ? `Validation failed: ${firstIssue}`
              : "Validation failed. Check email and password.",
            code: "VALIDATION_ERROR",
            details: error.flatten(),
          },
        },
        { status: 422 },
      );
    }

    return NextResponse.json(
      toAuthApiError(
        error instanceof Error ? error.message : "Unexpected error",
        "INTERNAL_ERROR",
      ),
      { status: 500 },
    );
  }
}
