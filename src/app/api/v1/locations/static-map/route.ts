import { NextResponse } from "next/server";
import { isGoogleMapsConfigured } from "@/features/location/services/google-places";

/**
 * Static map preview image (non-interactive).
 * Proxies Google Static Maps when configured; otherwise OSM static.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get("lat"));
    const lng = Number(searchParams.get("lng"));
    const w = Math.min(Number(searchParams.get("w") ?? 640) || 640, 640);
    const h = Math.min(Number(searchParams.get("h") ?? 180) || 180, 320);
    const zoom = Math.min(Number(searchParams.get("zoom") ?? 14) || 14, 18);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        {
          success: false,
          error: { message: "lat and lng required", code: "VALIDATION_ERROR" },
        },
        { status: 400 },
      );
    }

    let upstream: string;
    if (isGoogleMapsConfigured()) {
      const key = process.env.GOOGLE_MAPS_API_KEY!.trim();
      const params = new URLSearchParams({
        center: `${lat},${lng}`,
        zoom: String(zoom),
        size: `${w}x${h}`,
        scale: "2",
        maptype: "roadmap",
        markers: `color:0x2563eb|${lat},${lng}`,
        key,
      });
      upstream = `https://maps.googleapis.com/maps/api/staticmap?${params}`;
    } else {
      upstream = `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=${w}x${h}&markers=${lat},${lng},lightblue`;
    }

    const response = await fetch(upstream, { next: { revalidate: 86400 } });
    if (!response.ok) {
      return new NextResponse(null, { status: 502 });
    }

    const buffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") ?? "image/png";
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new NextResponse(null, { status: 500 });
  }
}
