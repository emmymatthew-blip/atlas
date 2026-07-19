import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  listActiveDeviceTokens,
  registerDeviceToken,
  revokeDeviceToken,
} from "@/features/notifications/services";
import { trackServerEvent } from "@/features/analytics/server";

const registerSchema = z.object({
  token: z.string().trim().min(8).max(512),
  platform: z.enum(["IOS", "ANDROID", "WEB"]),
});

const revokeSchema = z.object({
  token: z.string().trim().min(8).max(512),
});

/** GET — list active device registrations for the current user */
export async function GET() {
  try {
    const user = await ensurePublicUser();
    const devices = await listActiveDeviceTokens(user.id);
    return NextResponse.json({ success: true, data: { devices } });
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
            error instanceof Error ? error.message : "Could not list devices",
          code: "INTERNAL_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

/** POST — register / refresh a device token */
export async function POST(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = registerSchema.parse(await request.json());
    const result = await registerDeviceToken({
      userId: user.id,
      token: body.token,
      platform: body.platform,
      userAgent: request.headers.get("user-agent"),
    });

    if (result.success) {
      void trackServerEvent({
        event: "device_registered",
        distinctId: user.id,
        properties: { source: body.platform.toLowerCase() },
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
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Could not register device",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 422 },
    );
  }
}

/** DELETE — revoke a device token */
export async function DELETE(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = revokeSchema.parse(await request.json());
    const result = await revokeDeviceToken({
      userId: user.id,
      token: body.token,
    });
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
          message:
            error instanceof Error ? error.message : "Could not revoke device",
          code: "VALIDATION_ERROR",
        },
      },
      { status: 422 },
    );
  }
}
