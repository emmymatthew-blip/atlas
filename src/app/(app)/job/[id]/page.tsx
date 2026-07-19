import { notFound } from "next/navigation";
import { JobDetail } from "@/features/jobs";
import { getJob } from "@/features/jobs/services";
import { getAuthUser } from "@/lib/auth";
import { buildPageMetadata } from "@/lib/seo";
import { serializeForClient } from "@/lib/serialize";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const result = await getJob(id);
  if (!result.success) return { title: "Job" };
  const primary = result.data.media[0];
  return buildPageMetadata({
    title: result.data.title,
    description: result.data.description,
    path: `/job/${result.data.id}`,
    image: primary?.thumbnailUrl ?? primary?.url,
    type: "article",
  });
}

export default async function JobPage({ params }: PageProps) {
  const { id } = await params;
  const auth = await getAuthUser();
  const result = await getJob(id, { viewerId: auth?.id });
  if (!result.success) notFound();
  return <JobDetail job={serializeForClient(result.data)} />;
}
