import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { PropertyCreateSchema } from "@/features/properties/schemas";
import { createProperty } from "@/features/properties/services";
import { trackServerEvent } from "@/features/analytics/server";

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = await request.json();
    const input = PropertyCreateSchema.parse(body);
    const result = await createProperty(user.id, input);

    if (result.success) {
      void trackServerEvent({
        event: "discovery_created",
        distinctId: user.id,
        properties: {
          discovery_id: result.data.id,
          discovery_type: "PROPERTY",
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
            error instanceof Error
              ? error.message
              : "Failed to create property",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
