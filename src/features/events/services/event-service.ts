import { createDiscovery, getDiscovery } from "@/features/discovery/services";
import {
  EventCreateSchema,
  eventToDiscoveryInput,
  type EventCreateInput,
} from "@/features/events/schemas";
import { fail, ok, type ServiceResult } from "@/services";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export async function createEvent(
  userId: string,
  raw: EventCreateInput,
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const input = EventCreateSchema.parse(raw);
  return createDiscovery(userId, eventToDiscoveryInput(input));
}

export async function getEvent(
  id: string,
  options?: { viewerId?: string },
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const result = await getDiscovery(id, options);
  if (!result.success) return result;
  if (result.data.type !== "EVENT") {
    return fail("Event not found.", "NOT_FOUND");
  }
  return ok(result.data);
}
