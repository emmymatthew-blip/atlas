import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser, getAuthUser } from "@/lib/auth";
import {
  deleteDiscovery,
  getDiscovery,
  updateDiscovery,
} from "@/features/discovery/services";
import { DiscoveryUpdateSchema } from "@/features/discovery/schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const auth = await getAuthUser();
    const result = await getDiscovery(id, { viewerId: auth?.id });

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed to load",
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
    const input = DiscoveryUpdateSchema.parse(body);
    const result = await updateDiscovery(user.id, id, input);

    const status = result.success
      ? 200
      : result.error.includes("not found")
        ? 404
        : result.error.includes("cannot")
          ? 403
          : 400;

    return NextResponse.json(result, { status });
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
          message: error instanceof Error ? error.message : "Update failed",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const result = await deleteDiscovery(user.id, id);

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
        { status: error.code === "UNAUTHENTICATED" ? 401 : 403 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Delete failed",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
