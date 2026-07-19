/**
 * Consistent AuthError → HTTP mapping for API routes.
 */

import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";

export function authErrorStatus(error: AuthError): number {
  switch (error.code) {
    case "UNAUTHENTICATED":
      return 401;
    case "NOT_FOUND":
      return 404;
    case "FORBIDDEN":
    case "NOT_CREATOR":
      return 403;
    default:
      return 401;
  }
}

/** JSON error response for AuthError (standard Atlas API shape). */
export function authErrorResponse(error: AuthError) {
  return NextResponse.json(
    {
      success: false,
      error: { message: error.message, code: error.code },
    },
    { status: authErrorStatus(error) },
  );
}
