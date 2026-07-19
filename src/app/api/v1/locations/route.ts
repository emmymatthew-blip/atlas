import { NextResponse } from "next/server";
import { listLocations, listPlaces } from "@/features/location/services";
import { AuthError, ensurePublicUser } from "@/lib/auth";
import { updateUserLocationPreference } from "@/features/location/services";
import { trackServerEvent } from "@/features/analytics/server";
import { z } from "zod";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const locationId = searchParams.get("locationId");

    const [locations, places] = await Promise.all([
      listLocations(80, { q }),
      listPlaces(80, { q, locationId }),
    ]);

    return NextResponse.json({
      success: true,
      data: { locations, places },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to load locations",
          code: "LOCATION_ERROR",
        },
      },
      { status: 500 },
    );
  }
}

const preferenceSchema = z.object({
  locationId: z.string().uuid().nullable(),
});

export async function PATCH(request: Request) {
  try {
    const user = await ensurePublicUser();
    const body = preferenceSchema.parse(await request.json());
    await updateUserLocationPreference({
      userId: user.id,
      locationId: body.locationId,
    });

    // City selection is the primary onboarding step for one-city launch.
    if (body.locationId) {
      void trackServerEvent({
        event: "onboarding_completed",
        distinctId: user.id,
        properties: {
          location_id: body.locationId,
          source: "location_preference",
        },
      });
    }

    return NextResponse.json({ success: true, data: { saved: true } });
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
            error instanceof Error ? error.message : "Failed to save location",
          code: "LOCATION_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
