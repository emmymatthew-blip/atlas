import { getAuthUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ProviderQuoteInbox } from "@/features/quotes/components";

export const metadata = {
  title: "Quote inbox",
};

export default async function BusinessQuotesPage() {
  const auth = await getAuthUser();
  if (!auth) redirect("/login?next=/business/quotes");

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-md space-y-4 px-4 py-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Quote inbox</h1>
        <p className="text-sm text-muted-foreground">
          Respond to customer requests with professional quotes.
        </p>
      </div>
      <ProviderQuoteInbox />
    </div>
  );
}
