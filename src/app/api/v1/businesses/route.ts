import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { BusinessCreateSchema } from "@/features/business/schemas";
import {
  createBusiness,
  getOwnedBusinesses,
} from "@/features/business/services";
import { trackServerEvent } from "@/features/analytics/server";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const businesses = await getOwnedBusinesses(user.id);
    return NextResponse.json({ success: true, data: businesses });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        { status: error.code === "UNAUTHENTICATED" ? 401 : 403 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to list businesses",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = await request.json();
    const input = BusinessCreateSchema.parse(body);
    const result = await createBusiness(user.id, input);

    if (result.success && result.data) {
      void trackServerEvent({
        event: "business_created",
        distinctId: user.id,
        properties: {
          business_id: result.data.id,
          source: "businesses_api",
        },
      });
    }

    return NextResponse.json(result, {
      status: result.success ? 201 : 400,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        { status: error.code === "UNAUTHENTICATED" ? 401 : 403 },
      );
    }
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
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to create business",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
