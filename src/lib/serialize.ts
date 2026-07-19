/**
 * Convert Prisma / server values into JSON-safe plain objects for Client Components.
 * Handles Decimal (→ string), Date (→ ISO string), and nested structures.
 */
export function serializeForClient<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
