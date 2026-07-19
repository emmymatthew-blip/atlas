export function formatPrice(
  price: string | number | null | undefined,
  currency = "NGN",
) {
  if (price == null) return null;
  return `${currency} ${String(price)}`;
}

export function conditionLabel(condition: string | null | undefined) {
  if (!condition) return null;
  return condition.charAt(0) + condition.slice(1).toLowerCase();
}
