import { NextResponse } from "next/server";
import { GeoService } from "@/features/location/services/geo-service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const sessionToken = searchParams.get("sessionToken") ?? undefined;
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const cityContext = searchParams.get("city") ?? undefined;

    if (q.length < 2) {
      return NextResponse.json({
        success: true,
        data: {
          suggestions: [],
          source: "atlas" as const,
          provider: null,
        },
      });
    }

    const result = await GeoService.autocomplete({
      query: q,
      sessionToken,
      latitude: lat != null ? Number(lat) : null,
      longitude: lng != null ? Number(lng) : null,
      cityContext,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to autocomplete locations",
          code: "LOCATION_AUTOCOMPLETE_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
