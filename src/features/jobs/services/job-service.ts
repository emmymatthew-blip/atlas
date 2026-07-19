import { createDiscovery, getDiscovery } from "@/features/discovery/services";
import {
  JobCreateSchema,
  jobToDiscoveryInput,
  type JobCreateInput,
} from "@/features/jobs/schemas";
import { fail, ok, type ServiceResult } from "@/services";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

export async function createJob(
  userId: string,
  raw: JobCreateInput,
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const input = JobCreateSchema.parse(raw);
  return createDiscovery(userId, jobToDiscoveryInput(input));
}

export async function getJob(
  id: string,
  options?: { viewerId?: string },
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const result = await getDiscovery(id, options);
  if (!result.success) return result;
  if (result.data.type !== "JOB") {
    return fail("Job not found.", "NOT_FOUND");
  }
  return ok(result.data);
}
