import { CreateProductWizard } from "@/features/marketplace";

export const metadata = {
  title: "List a product",
};

type CreateProductPageProps = {
  searchParams: Promise<{ kind?: string }>;
};

const KIND_MAP = {
  NEW_PRODUCT: "NEW_PRODUCT",
  USED_ITEM: "USED_ITEM",
  DEAL: "DEAL",
  PROMOTION: "PROMOTION",
  deal: "DEAL",
  promotion: "PROMOTION",
  used: "USED_ITEM",
} as const;

export default async function CreateProductPage({
  searchParams,
}: CreateProductPageProps) {
  const params = await searchParams;
  const raw = params.kind?.trim() ?? "";
  const initialListingKind =
    KIND_MAP[raw as keyof typeof KIND_MAP] ?? "NEW_PRODUCT";

  return <CreateProductWizard initialListingKind={initialListingKind} />;
}
