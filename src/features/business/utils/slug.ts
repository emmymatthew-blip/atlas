/**
 * Generate a URL-safe business slug from a name.
 */
export function slugifyBusinessName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

export function buildWhatsAppBusinessUrl(phone: string, businessName: string) {
  const digits = phone.replace(/[^\d+]/g, "").replace("+", "");
  const text = encodeURIComponent(
    `Hi! I found ${businessName} on Atlas and I'd like to learn more.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function formatOpeningHours(
  hours: Record<string, string> | null | undefined,
) {
  if (!hours || Object.keys(hours).length === 0) return [];
  return Object.entries(hours).map(([day, value]) => ({
    day,
    value,
  }));
}
