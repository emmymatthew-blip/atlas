import { QuoteBuilder } from "@/features/quotes/components";
import { getAuthUser } from "@/lib/auth";
import { getQuoteRequest } from "@/features/quotes/services";
import { redirect, notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata = {
  title: "Create quote",
};

export default async function CreateQuotePage({ params }: PageProps) {
  const auth = await getAuthUser();
  if (!auth) redirect("/login");
  const { id } = await params;

  const result = await getQuoteRequest(auth.id, id);
  if (!result.success) {
    if (result.code === "NOT_FOUND") notFound();
    redirect("/business/quotes");
  }

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-md space-y-4 px-4 py-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Create quote</h1>
        <p className="text-sm text-muted-foreground">
          For “{result.data.title}”
        </p>
      </div>
      <QuoteBuilder
        quoteRequestId={result.data.id}
        defaultTitle={`Quote for ${result.data.discovery.title}`}
      />
    </div>
  );
}
