import { NextResponse } from "next/server";
import { z } from "zod";
import { GeoService } from "@/features/location/services/geo-service";

const bodySchema = z.object({
  providerPlaceId: z.string().min(1).optional().nullable(),
  provider: z
    .enum(["google", "mapbox", "openstreetmap", "here", "atlas"])
    .optional()
    .nullable(),
  /** @deprecated Prefer providerPlaceId */
  googlePlaceId: z.string().min(1).optional().nullable(),
  locationId: z.string().uuid().optional().nullable(),
  placeId: z.string().uuid().optional().nullable(),
  sessionToken: z.string().optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());

    if (
      !body.providerPlaceId &&
      !body.googlePlaceId &&
      !body.locationId &&
      !body.placeId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message:
              "Provide providerPlaceId, locationId, or placeId",
            code: "VALIDATION_ERROR",
          },
        },
        { status: 400 },
      );
    }

    const selection = await GeoService.resolve({
      providerPlaceId: body.providerPlaceId,
      provider: body.provider,
      googlePlaceId: body.googlePlaceId,
      locationId: body.locationId,
      placeId: body.placeId,
      sessionToken: body.sessionToken,
      latitude: body.latitude,
      longitude: body.longitude,
    });

    if (!selection) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Could not resolve location",
            code: "LOCATION_RESOLVE_ERROR",
          },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: { selection },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: error.issues[0]?.message ?? "Invalid request",
            code: "VALIDATION_ERROR",
          },
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to resolve location",
          code: "LOCATION_RESOLVE_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
