import { notFound } from "next/navigation";
import { ProductDetail } from "@/features/marketplace";
import { getProduct } from "@/features/marketplace/services";
import { getAuthUser } from "@/lib/auth";
import { buildPageMetadata } from "@/lib/seo";
import { serializeForClient } from "@/lib/serialize";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const result = await getProduct(id);
  if (!result.success) return { title: "Product" };
  const primary = result.data.media[0];
  return buildPageMetadata({
    title: result.data.title,
    description: result.data.description,
    path: `/product/${result.data.id}`,
    image: primary?.thumbnailUrl ?? primary?.url,
    type: "article",
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const auth = await getAuthUser();
  const result = await getProduct(id, { viewerId: auth?.id });
  if (!result.success) notFound();
  return <ProductDetail product={serializeForClient(result.data)} />;
}
