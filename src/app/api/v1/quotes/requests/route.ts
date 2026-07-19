import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { QuoteRequestCreateSchema } from "@/features/quotes/schemas";
import {
  createQuoteRequest,
  listCustomerQuoteRequests,
} from "@/features/quotes/services";
import { trackServerEvent } from "@/features/analytics/server";
import { serializeForClient } from "@/lib/serialize";
import { toApiResult } from "@/services";

function authError(error: AuthError) {
  return NextResponse.json(
    { success: false, error: { message: error.message, code: error.code } },
    { status: error.code === "UNAUTHENTICATED" ? 401 : 403 },
  );
}

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const result = await listCustomerQuoteRequests(user.id);
    return NextResponse.json(
      result.success
        ? { success: true, data: serializeForClient(result.data) }
        : toApiResult(result),
      { status: result.success ? 200 : 400 },
    );
  } catch (error) {
    if (error instanceof AuthError) return authError(error);
    return NextResponse.json(
      {
        success: false,
        error: { message: "Failed to list requests", code: "INTERNAL_ERROR" },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = await request.json();
    const input = QuoteRequestCreateSchema.parse(body);
    const result = await createQuoteRequest(user.id, input);

    if (result.success) {
      void trackServerEvent({
        event: "quote_request_submitted",
        distinctId: user.id,
        properties: {
          quote_request_id: result.data.id,
          discovery_id: result.data.discoveryId,
          business_id: result.data.businessId ?? undefined,
          category_id: result.data.serviceCategoryId ?? undefined,
        },
      });
      void trackServerEvent({
        event: "quote_submitted",
        distinctId: user.id,
        properties: {
          quote_request_id: result.data.id,
          discovery_id: result.data.discoveryId,
        },
      });
    }

    return NextResponse.json(
      result.success
        ? { success: true, data: serializeForClient(result.data) }
        : toApiResult(result),
      { status: result.success ? 201 : 400 },
    );
  } catch (error) {
    if (error instanceof AuthError) return authError(error);
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Validation failed",
            code: "VALIDATION_ERROR",
            details: error.flatten(),
          },
        },
        { status: 422 },
      );
    }
    console.error("[quotes/requests POST]", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to create request",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
