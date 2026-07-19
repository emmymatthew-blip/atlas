import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser, getAuthUser } from "@/lib/auth";
import { BusinessUpdateSchema } from "@/features/business/schemas";
import {
  getBusinessByIdOrSlug,
  trackBusinessEvent,
  updateBusiness,
} from "@/features/business/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const result = await getBusinessByIdOrSlug(id);

    if (result.success) {
      const auth = await getAuthUser();
      const { searchParams } = new URL(request.url);
      if (searchParams.get("track") !== "0") {
        void trackBusinessEvent({
          businessId: result.data.id,
          userId: auth?.id,
          type: "PROFILE_VIEW",
        });
      }
    }

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to load business",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const body = await request.json();
    const input = BusinessUpdateSchema.parse(body);
    const result = await updateBusiness(user.id, id, input);

    return NextResponse.json(result, {
      status: result.success ? 200 : 400,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        {
          status:
            error.code === "UNAUTHENTICATED"
              ? 401
              : error.code === "FORBIDDEN"
                ? 403
                : 404,
        },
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
            error instanceof Error ? error.message : "Failed to update business",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
