import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { listCustomerQuoteRequests } from "@/features/quotes/services";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common";
import { serializeForClient } from "@/lib/serialize";

export const metadata = {
  title: "My quotes",
};

export default async function MyQuotesPage() {
  const auth = await getAuthUser();
  if (!auth) redirect("/login?next=/quotes");

  const result = await listCustomerQuoteRequests(auth.id);
  const items = result.success ? serializeForClient(result.data) : [];

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-md space-y-4 px-4 py-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">My quotes</h1>
        <p className="text-sm text-muted-foreground">
          Track requests and review provider proposals.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No quote requests"
          description="Request a quote from a quote-enabled service listing."
        />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/quotes/${item.id}`}
                className="block rounded-2xl border border-border/70 bg-surface px-4 py-3 transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.title}</p>
                    <p className="text-caption text-muted-foreground">
                      {item.business?.name ?? item.discovery.title}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {item.status.replaceAll("_", " ")}
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
