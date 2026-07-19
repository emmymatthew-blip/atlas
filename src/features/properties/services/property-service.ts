import { createDiscovery, getDiscovery } from "@/features/discovery/services";
import {
  PropertyCreateSchema,
  propertyToDiscoveryInput,
  type PropertyCreateInput,
} from "@/features/properties/schemas";
import { fail, ok, type ServiceResult } from "@/services";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export async function createProperty(
  userId: string,
  raw: PropertyCreateInput,
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const input = PropertyCreateSchema.parse(raw);
  return createDiscovery(userId, propertyToDiscoveryInput(input));
}

export async function getProperty(
  id: string,
  options?: { viewerId?: string },
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const result = await getDiscovery(id, options);
  if (!result.success) return result;
  if (result.data.type !== "PROPERTY") {
    return fail("Property not found.", "NOT_FOUND");
  }
  return ok(result.data);
}
