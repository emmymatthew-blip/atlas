import { QuoteRequestDetail } from "@/features/quotes/components";
import { getAuthUser } from "@/lib/auth";
import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata = {
  title: "Quote request",
};

export default async function BusinessQuoteDetailPage({ params }: PageProps) {
  const auth = await getAuthUser();
  if (!auth) redirect("/login");
  const { id } = await params;

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-md px-4 py-6">
      <QuoteRequestDetail requestId={id} mode="provider" />
    </div>
  );
}
