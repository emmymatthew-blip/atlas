import { NextResponse } from "next/server";
import { searchQuerySchema } from "@/features/search/schemas";
import {
  getPopularSearches,
  getRecentSearches,
  saveSearchHistory,
  searchDiscoveries,
} from "@/features/search/services";
import { searchBusinesses } from "@/features/business/services";
import { getAuthUser } from "@/lib/auth";
import { trackServerEvent } from "@/features/analytics/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = searchQuerySchema.parse({
      q: searchParams.get("q") ?? searchParams.get("query") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      location: searchParams.get("location") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      employmentType: searchParams.get("employmentType") ?? undefined,
      propertyType: searchParams.get("propertyType") ?? undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      bedrooms: searchParams.get("bedrooms") || undefined,
      cursor: searchParams.get("cursor") ?? undefined,
      limit: searchParams.get("limit") ?? 12,
      lat: searchParams.get("lat") || undefined,
      lng: searchParams.get("lng") || undefined,
      nearMe: searchParams.get("nearMe") ?? undefined,
    });

    const auth = await getAuthUser();
    const nearMe =
      parsed.nearMe === "1" || parsed.nearMe === "true";

    const page = await searchDiscoveries({
      q: parsed.q,
      categoryId: parsed.category,
      location: parsed.location,
      type: parsed.type,
      employmentType: parsed.employmentType,
      propertyType: parsed.propertyType,
      minPrice: parsed.minPrice,
      maxPrice: parsed.maxPrice,
      bedrooms: parsed.bedrooms,
      cursor: parsed.cursor,
      limit: parsed.limit,
      lat: parsed.lat,
      lng: parsed.lng,
      nearMe,
      userId: auth?.id,
    });

    if (auth?.id && parsed.q?.trim()) {
      void saveSearchHistory(auth.id, parsed.q);
    }

    const [recent, popular, businesses] = await Promise.all([
      auth?.id ? getRecentSearches(auth.id) : Promise.resolve([]),
      getPopularSearches(),
      searchBusinesses(parsed.q ?? "", 6),
    ]);

    const resultCount = page.results.length + businesses.length;
    if (parsed.q?.trim()) {
      void trackServerEvent({
        event: resultCount === 0 ? "search_no_results" : "search_completed",
        distinctId: auth?.id,
        properties: {
          query_length: parsed.q.trim().length,
          result_count: resultCount,
          source: "search_api",
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        discoveries: page.results,
        businesses,
        nextCursor: page.nextCursor,
        hasMore: page.hasMore,
        query: page.query,
        suggestions: page.suggestions,
        recentSearches: recent,
        popularSearches: popular,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Search failed",
          code: "SEARCH_ERROR",
        },
      },
      { status: 500 },
    );
  }
}
