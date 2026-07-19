/**
 * Thin create publish helpers — routes stay thin; wizards call these.
 */

export async function publishJson<T extends { id: string }>(
  url: string,
  body: unknown,
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok || !payload.success) {
    throw new Error(payload?.error?.message ?? "Could not publish");
  }
  return payload.data as T;
}

export function mediaPayload(
  media: Array<{
    url: string;
    thumbnailUrl?: string | null;
    type: string;
    width?: number | null;
    height?: number | null;
    sizeBytes?: number | null;
    mimeType?: string | null;
  }>,
) {
  return media.map((item, index) => ({
    url: item.url,
    thumbnailUrl: item.thumbnailUrl ?? null,
    type: item.type,
    width: item.width ?? null,
    height: item.height ?? null,
    sizeBytes: item.sizeBytes ?? null,
    mimeType: item.mimeType ?? null,
    sortOrder: index,
  }));
}
