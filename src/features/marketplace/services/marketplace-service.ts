import { createDiscovery, getDiscovery } from "@/features/discovery/services";
import {
  ProductCreateSchema,
  productToDiscoveryInput,
  type ProductCreateInput,
} from "@/features/marketplace/schemas";
import { fail, ok, type ServiceResult } from "@/services";
import type { DiscoveryWithRelations } from "@/features/discovery/types/discovery";

const PRODUCT_TYPES = new Set(["PRODUCT", "DEAL"]);

export async function createProduct(
  userId: string,
  raw: ProductCreateInput,
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const input = ProductCreateSchema.parse(raw);
  return createDiscovery(userId, productToDiscoveryInput(input));
}

export async function getProduct(
  id: string,
  options?: { viewerId?: string },
): Promise<ServiceResult<DiscoveryWithRelations>> {
  const result = await getDiscovery(id, options);
  if (!result.success) return result;
  if (!PRODUCT_TYPES.has(result.data.type)) {
    return fail("Product listing not found.", "NOT_FOUND");
  }
  return ok(result.data);
}
