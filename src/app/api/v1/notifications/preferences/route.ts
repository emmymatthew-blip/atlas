import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/features/notifications/services";

export async function GET() {
  try {
    const user = await ensurePublicUser();
    const prefs = await getNotificationPreferences(user.id);
    return NextResponse.json({ success: true, data: prefs });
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
          code: "PREFERENCE_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

const schema = z.object({
  discoveryAlerts: z.boolean().optional(),
  businessUpdates: z.boolean().optional(),
  eventReminders: z.boolean().optional(),
  marketingNotifications: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  whatsappEnabled: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = schema.parse(await request.json());
    const prefs = await updateNotificationPreferences(user.id, body);
    return NextResponse.json({ success: true, data: prefs });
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
          code: "PREFERENCE_ERROR",
        },
      },
      { status: 400 },
    );
  }
}
