import { CollectionDetailView } from "@/features/interactions/components/collection-detail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata = {
  title: "Collection",
};

export default async function CollectionPage({ params }: PageProps) {
  const { id } = await params;
  return <CollectionDetailView collectionId={id} />;
}
