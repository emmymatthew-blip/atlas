import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QuoteRequestWizard } from "@/features/quotes/components";
import { serializeForClient } from "@/lib/serialize";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageProps = {
  params: Promise<{ discoveryId: string }>;
};

export const metadata = {
  title: "Request a quote",
};

export default async function QuoteRequestPage({ params }: PageProps) {
  const auth = await getAuthUser();
  if (!auth) {
    const { discoveryId } = await params;
    redirect(`/login?next=${encodeURIComponent(`/quote/request/${discoveryId}`)}`);
  }

  const { discoveryId } = await params;
  const discovery = await prisma.discovery.findFirst({
    where: {
      id: discoveryId,
      deletedAt: null,
      status: "PUBLISHED",
      type: "SERVICE",
    },
    select: {
      id: true,
      title: true,
      quoteEnabled: true,
      creatorId: true,
      category: { select: { id: true, slug: true } },
      business: { select: { id: true, name: true, ownerId: true } },
    },
  });

  if (!discovery || !discovery.quoteEnabled) {
    notFound();
  }

  const providerId = discovery.business?.ownerId ?? discovery.creatorId;
  const isOwnService = providerId === auth.id;
  const data = serializeForClient(discovery);

  if (isOwnService) {
    return (
      <div className="atlas-optical-center mx-auto w-full max-w-md space-y-4 px-4 py-6">
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold">
            This is your service
          </h1>
          <p className="text-sm text-muted-foreground">
            You can’t request a quote on your own listing. Open the Quotes inbox
            to respond to customer requests, or switch to another account to test
            the customer flow.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Link
            href="/business/quotes"
            className={cn(buttonVariants(), "min-h-11")}
          >
            Open quote inbox
          </Link>
          <Link
            href={`/discoveries/${data.id}`}
            className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
          >
            Back to service
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-md px-4 py-6">
      <QuoteRequestWizard
        discoveryId={data.id}
        serviceTitle={data.title}
        categorySlug={data.category?.slug}
        categoryId={data.category?.id}
        businessName={data.business?.name}
      />
    </div>
  );
}
