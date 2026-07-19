import { notFound } from "next/navigation";
import { PropertyDetail } from "@/features/properties";
import { getProperty } from "@/features/properties/services";
import { getAuthUser } from "@/lib/auth";
import { buildPageMetadata } from "@/lib/seo";
import { serializeForClient } from "@/lib/serialize";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const result = await getProperty(id);
  if (!result.success) return { title: "Property" };
  const primary = result.data.media[0];
  return buildPageMetadata({
    title: result.data.title,
    description: result.data.description,
    path: `/property/${result.data.id}`,
    image: primary?.thumbnailUrl ?? primary?.url,
    type: "article",
  });
}

export default async function PropertyPage({ params }: PageProps) {
  const { id } = await params;
  const auth = await getAuthUser();
  const result = await getProperty(id, { viewerId: auth?.id });
  if (!result.success) notFound();
  return <PropertyDetail property={serializeForClient(result.data)} />;
}
