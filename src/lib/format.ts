const TYPE_LABELS: Record<string, string> = {
  PRODUCT: "Product",
  PROPERTY: "Property",
  EVENT: "Event",
  JOB: "Job",
  PLACE: "Place",
  SERVICE: "Service",
  FOOD: "Food",
  EXPERIENCE: "Experience",
  DEAL: "Deal",
  BUSINESS: "Business",
  POST: "Post",
  GUIDE: "Guide",
  RECOMMENDATION: "Recommendation",
  LIST: "List",
  LOCAL_TIP: "Local tip",
  OTHER: "Discovery",
};

export function formatDiscoveryType(type: string): string {
  return TYPE_LABELS[type] ?? type.charAt(0) + type.slice(1).toLowerCase();
}

export function formatPrice(
  price: string | number | { toString(): string } | null | undefined,
  currency = "NGN",
): string | null {
  if (price == null || price === "") return null;
  const numeric =
    typeof price === "number" ? price : Number(String(price).replace(/,/g, ""));
  if (!Number.isFinite(numeric)) {
    return `${currency} ${String(price)}`;
  }
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: numeric % 1 === 0 ? 0 : 2,
    }).format(numeric);
  } catch {
    return `${currency} ${numeric.toLocaleString()}`;
  }
}

export type ServicePricingInput = {
  pricingType?: string | null;
  quoteEnabled?: boolean | null;
  price?: string | number | { toString(): string } | null;
  startingPrice?: string | number | { toString(): string } | null;
  currency?: string | null;
};

/** Human-readable service price line for cards and detail. */
export function formatServicePricing(
  input: ServicePricingInput,
): string | null {
  const currency = input.currency ?? "NGN";
  if (input.pricingType === "REQUEST_QUOTE") {
    return "Custom Quote";
  }
  if (input.pricingType === "STARTING_FROM") {
    const formatted = formatPrice(input.startingPrice, currency);
    return formatted ? `From ${formatted}` : "Starting price on request";
  }
  if (input.pricingType === "FIXED_PRICE") {
    return formatPrice(input.price, currency);
  }
  // Legacy SERVICE rows without pricingType — fall back to price
  return formatPrice(input.price ?? input.startingPrice, currency);
}

export function isQuoteReadyService(input: {
  type?: string | null;
  pricingType?: string | null;
  quoteEnabled?: boolean | null;
}): boolean {
  return (
    input.type === "SERVICE" &&
    (input.quoteEnabled === true || input.pricingType === "REQUEST_QUOTE")
  );
}
