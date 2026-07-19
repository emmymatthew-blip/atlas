import { NextResponse } from "next/server";
import { GeoService } from "@/features/location/services/geo-service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get("lat"));
    const lng = Number(searchParams.get("lng"));
    const radiusMeters = searchParams.get("radius")
      ? Number(searchParams.get("radius"))
      : 2500;
    const query = searchParams.get("q") ?? undefined;

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "lat and lng are required",
            code: "VALIDATION_ERROR",
          },
        },
        { status: 400 },
      );
    }

    const result = await GeoService.nearby({
      latitude: lat,
      longitude: lng,
      radiusMeters,
      query,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Nearby search failed",
          code: "NEARBY_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
