import { NextResponse } from "next/server";
import { z } from "zod";
import { GeoService } from "@/features/location/services/geo-service";

const bodySchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const selection = await GeoService.reverseGeocode(body);

    if (!selection) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message:
              "Could not resolve your current location. Try searching manually.",
            code: "REVERSE_GEOCODE_ERROR",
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
            message: error.issues[0]?.message ?? "Invalid coordinates",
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
              : "Failed to reverse geocode",
          code: "REVERSE_GEOCODE_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
