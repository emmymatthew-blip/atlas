import { NextResponse } from "next/server";
import { z } from "zod";
import { GeoService } from "@/features/location/services/geo-service";

const bodySchema = z.object({
  providerPlaceId: z.string().min(1),
  provider: z
    .enum(["google", "mapbox", "openstreetmap", "here", "atlas"])
    .optional()
    .nullable(),
  sessionToken: z.string().optional(),
});

/** Prefetch place details into GeoCache (no Atlas row writes). */
export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const result = await GeoService.prefetchDetails(body);
    return NextResponse.json({ success: true, data: result });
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
            error instanceof Error ? error.message : "Prefetch failed",
          code: "PREFETCH_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
