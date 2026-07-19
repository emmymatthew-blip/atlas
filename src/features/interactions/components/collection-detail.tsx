"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LoadingState, ErrorState, EmptyState } from "@/components/common";
import { DiscoveryCardFrame } from "@/features/discovery/components/discovery-card-frame";
import { toDiscoveryCardData } from "@/features/feed/utils/map-discovery";
import { cn } from "@/lib/utils";

type CollectionDetail = {
  id: string;
  name: string;
  items: Array<{
    discoveryId: string;
    discovery: {
      id: string;
      title: string;
      type: string;
      description: string | null;
      whatsapp?: string | null;
      price?: string | number | null;
      currency?: string | null;
      pricingType?: string | null;
      quoteEnabled?: boolean | null;
      startingPrice?: string | number | null;
      media?: Array<{
        id: string;
        url: string;
        thumbnailUrl: string | null;
        type: "IMAGE" | "VIDEO";
      }>;
      category?: { name: string; slug: string } | null;
      location?: { city: string; country: string } | null;
      place?: { name: string } | null;
      business?: {
        id?: string | null;
        name: string;
        slug?: string | null;
        whatsapp: string | null;
        verified?: boolean;
        logoUrl?: string | null;
      } | null;
      creator?: {
        username: string | null;
        avatarUrl: string | null;
        profile: { displayName: string | null } | null;
      } | null;
    };
  }>;
};

export function CollectionDetailView({ collectionId }: { collectionId: string }) {
  const router = useRouter();
  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{
    discoveryId: string;
    title: string;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/collections/${collectionId}`);
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Not found");
      }
      setCollection(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => {
    void load();
  }, [load]);

  const coverUrl = useMemo(() => {
    const media = collection?.items[0]?.discovery?.media?.[0];
    return media?.thumbnailUrl || media?.url || null;
  }, [collection]);

  async function confirmRemoveItem() {
    if (!removeTarget) return;
    const { discoveryId } = removeTarget;
    setRemovingId(discoveryId);
    try {
      const response = await fetch(`/api/v1/collections/${collectionId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discoveryId, action: "remove" }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        toast.error(payload?.error?.message ?? "Could not remove");
        return;
      }
      toast.success("Removed");
      setRemoveTarget(null);
      setCollection((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.filter((item) => item.discoveryId !== discoveryId),
            }
          : prev,
      );
    } finally {
      setRemovingId(null);
    }
  }

  async function confirmDeleteCollection() {
    if (!collection) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/v1/collections/${collectionId}`, {
        method: "DELETE",
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        toast.error(payload?.error?.message ?? "Could not delete");
        return;
      }
      setDeleteOpen(false);
      toast.success("Collection deleted");
      router.push("/collections");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <LoadingState label="Loading collection…" />;
  if (error || !collection) {
    return (
      <ErrorState
        title="Collection unavailable"
        message={error ?? "Not found"}
        onRetry={load}
      />
    );
  }

  return (
    <article className="atlas-optical-center mx-auto w-full max-w-lg pb-[calc(var(--chrome-height)+1.5rem)]">
      <section
        className="relative -mx-4 -mt-4 overflow-hidden bg-muted md:mx-0 md:-mt-6 md:rounded-[1.75rem] md:border md:border-border/40 md:shadow-media"
        aria-label="Collection cover"
      >
        <div className="relative aspect-3/4 min-h-[16rem] max-h-[42dvh] md:aspect-16/10 md:max-h-none md:min-h-56">
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt=""
              fill
              priority
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div
              className="absolute inset-0 bg-linear-to-br from-primary/40 via-muted to-background"
              aria-hidden
            />
          )}
          <div
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/25"
            aria-hidden
          />
        </div>

        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-4 md:px-5">
          <Link
            href="/collections"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-0 bg-black/45 text-white backdrop-blur-md outline-none hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-primary/50"
            aria-label="Back to collections"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-0 bg-black/45 text-white backdrop-blur-md outline-none hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-label="Collection actions"
            >
              <MoreHorizontal className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuItem
                className="min-h-11 cursor-pointer text-destructive focus:text-destructive"
                disabled={deleting}
                onClick={() => setDeleteOpen(true)}
              >
                Delete collection
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 space-y-1 p-4 text-white md:p-5">
          <p className="text-caption font-semibold tracking-[0.14em] text-white/70 uppercase">
            Collection
          </p>
          <h1 className="font-display text-[1.9rem] leading-[1.12] font-semibold tracking-tight md:text-[2.2rem]">
            {collection.name}
          </h1>
          <p className="text-sm text-white/75">
            {collection.items.length} saved
            {collection.items.length === 1 ? " discovery" : " discoveries"}
          </p>
        </div>
      </section>

      <div className="space-y-4 pt-6">
        {collection.items.length === 0 ? (
          <EmptyState
            title="Empty collection"
            description="Add discoveries from product, event, or discovery pages."
          />
        ) : (
          <ul className="space-y-4">
            {collection.items.map((item) => (
              <li key={item.discoveryId}>
                <DiscoveryCardFrame
                  size="list"
                  discovery={toDiscoveryCardData({
                    id: item.discovery.id,
                    type: item.discovery.type,
                    title: item.discovery.title,
                    description: item.discovery.description,
                    whatsapp: item.discovery.whatsapp ?? null,
                    price: item.discovery.price ?? null,
                    currency: item.discovery.currency ?? "NGN",
                    pricingType: item.discovery.pricingType,
                    quoteEnabled: item.discovery.quoteEnabled,
                    startingPrice: item.discovery.startingPrice,
                    media: item.discovery.media ?? [],
                    category: item.discovery.category ?? null,
                    location: item.discovery.location ?? null,
                    place: item.discovery.place ?? null,
                    business: item.discovery.business ?? null,
                    creator: item.discovery.creator,
                  })}
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className={cn(
                      "absolute top-3 right-3 z-20 min-h-11 min-w-11 rounded-full border-0 bg-black/45 text-white backdrop-blur-md",
                      "hover:bg-black/60 hover:text-white",
                    )}
                    disabled={removingId === item.discoveryId}
                    aria-label="Remove from collection"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setRemoveTarget({
                        discoveryId: item.discoveryId,
                        title: item.discovery.title,
                      });
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </DiscoveryCardFrame>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-semibold">
              Delete collection?
            </DialogTitle>
            <DialogDescription>
              Delete “{collection.name}”? Saved discoveries stay in Atlas — only
              this list is removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={deleting}
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="min-h-11"
              disabled={deleting}
              onClick={() => void confirmDeleteCollection()}
            >
              {deleting ? "Deleting…" : "Delete collection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={removeTarget != null}
        onOpenChange={(open) => {
          if (!open && removingId == null) setRemoveTarget(null);
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-semibold">
              Remove from collection?
            </DialogTitle>
            <DialogDescription>
              Remove “{removeTarget?.title}” from this list? You can add it again
              later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={removingId != null}
              onClick={() => setRemoveTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="min-h-11"
              disabled={removingId != null}
              onClick={() => void confirmRemoveItem()}
            >
              {removingId != null ? "Removing…" : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
