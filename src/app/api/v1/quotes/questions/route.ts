import { NextResponse } from "next/server";
import { listQuoteQuestions } from "@/features/quotes/services";
import { serializeForClient } from "@/lib/serialize";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const categorySlug = url.searchParams.get("categorySlug");
  const discoveryId = url.searchParams.get("discoveryId");
  const result = await listQuoteQuestions({
    categorySlug,
    discoveryId,
  });
  return NextResponse.json(
    result.success
      ? { success: true, data: serializeForClient(result.data) }
      : result,
  );
}
