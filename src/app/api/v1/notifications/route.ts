import { NextResponse } from "next/server";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  countUnreadNotifications,
  listNotifications,
  markAllNotificationsRead,
} from "@/features/notifications/services";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const [notifications, unreadCount] = await Promise.all([
      listNotifications(user.id),
      countUnreadNotifications(user.id),
    ]);
    return NextResponse.json({
      success: true,
      data: { notifications, unreadCount },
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

export async function PATCH() {
  try {
    const user = await ensurePublicUser();
    await markAllNotificationsRead(user.id);
    return NextResponse.json({ success: true, data: { read: true } });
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
