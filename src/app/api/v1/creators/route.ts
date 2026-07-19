import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  activateCreator,
  getCreatorByUserId,
  updateCreatorProfile,
} from "@/features/creator/services/creator-service";
import {
  activateCreatorSchema,
  updateCreatorProfileSchema,
} from "@/features/creator/schemas/creator";
import { trackServerEvent } from "@/features/analytics/server";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const creator = await getCreatorByUserId(user.id);
    if (!creator) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "Not an active creator", code: "NOT_CREATOR" },
        },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: creator });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          success: false,
          error: { message: error.message, code: error.code },
        },
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "CREATOR_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = activateCreatorSchema.parse(await request.json());
    const result = await activateCreator(user.id, body);
    if (result.success) {
      void trackServerEvent({
        event: "creator_created",
        distinctId: user.id,
        properties: { source: "creators_api" },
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
        { status: 401 },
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
          message: error instanceof Error ? error.message : "Failed",
          code: "CREATOR_ERROR",
        },
      },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = updateCreatorProfileSchema.parse(await request.json());
    const result = await updateCreatorProfile(user.id, body);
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
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Failed",
          code: "CREATOR_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
