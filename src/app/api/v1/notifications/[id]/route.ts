import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  deleteNotification,
  markNotificationRead,
} from "@/features/notifications/services";
import { trackEngagementAnalytics } from "@/features/interactions/utils/analytics";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(_request: Request, context: RouteContext) {
  try {
    const user = await ensurePublicUser();
    const { id } = await context.params;
    const result = await markNotificationRead(user.id, id);
    if (result.success) {
      trackEngagementAnalytics({
        event: "notification_opened",
        notificationId: id,
      });
    }
    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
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
          code: "NOTIFICATION_ERROR",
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
    const result = await deleteNotification(user.id, id);
    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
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
          code: "NOTIFICATION_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
