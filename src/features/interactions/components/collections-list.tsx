"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FolderPlus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState, ErrorState } from "@/components/common";
import { cn } from "@/lib/utils";

type CollectionRow = {
  id: string;
  name: string;
  _count: { items: number };
  items: Array<{
    discovery: {
      media: Array<{ url: string; thumbnailUrl: string | null }>;
    };
  }>;
};

function coverUrlFor(collection: CollectionRow) {
  const media = collection.items[0]?.discovery?.media?.[0];
  return media?.thumbnailUrl || media?.url || null;
}

export function CollectionsList() {
  const [collections, setCollections] = useState<CollectionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/collections");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Failed");
      }
      setCollections(payload.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const savedTotal = useMemo(
    () => collections.reduce((sum, c) => sum + c._count.items, 0),
    [collections],
  );

  async function create() {
    setCreating(true);
    try {
      const response = await fetch("/api/v1/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Could not create");
      }
      setName("");
      setShowCreate(false);
      toast.success("Collection created");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setCreating(false);
    }
  }

  if (loading) return <LoadingState label="Loading collections…" />;
  if (error) {
    return (
      <ErrorState title="Collections unavailable" message={error} onRetry={load} />
    );
  }

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-6 pb-[calc(var(--chrome-height)+1.5rem)]">
      <header className="space-y-2">
        <p className="text-caption font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Saved
        </p>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="font-display text-[1.9rem] leading-tight font-semibold tracking-tight md:text-[2.1rem]">
              Collections
            </h1>
            <p className="text-sm text-muted-foreground">
              {savedTotal > 0
                ? `${savedTotal} saved across ${collections.length} collection${collections.length === 1 ? "" : "s"}`
                : "Group discoveries into trip lists, shopping boards, and weekend plans."}
            </p>
          </div>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="min-h-11 min-w-11 shrink-0"
            aria-label={showCreate ? "Close create form" : "Create collection"}
            onClick={() => setShowCreate((value) => !value)}
          >
            <Plus className={cn("size-5 transition-transform", showCreate && "rotate-45")} />
          </Button>
        </div>
      </header>

      {showCreate ? (
        <section className="relative overflow-hidden rounded-[1.35rem] border border-border/50 bg-surface p-4 shadow-soft">
          <div
            className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary/10 blur-2xl"
            aria-hidden
          />
          <p className="text-caption font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            New collection
          </p>
          <div className="mt-3 flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend in Lagos"
              className="min-h-11"
              onKeyDown={(e) => {
                if (e.key === "Enter" && name.trim().length >= 2) {
                  void create();
                }
              }}
            />
            <Button
              type="button"
              className="min-h-11 shrink-0 px-4"
              disabled={creating || name.trim().length < 2}
              onClick={() => void create()}
            >
              {creating ? "Creating…" : "Create"}
            </Button>
          </div>
        </section>
      ) : null}

      {collections.length === 0 ? (
        <section className="rounded-[1.35rem] border border-dashed border-border/60 bg-surface/40 px-5 py-12 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FolderPlus className="size-6" aria-hidden />
          </div>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            No collections yet
          </h2>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            Create a list, then add discoveries from product, event, or service
            pages.
          </p>
          <Button
            type="button"
            className="mt-5 min-h-11 gap-1.5"
            onClick={() => setShowCreate(true)}
          >
            <Plus className="size-4" aria-hidden />
            Create collection
          </Button>
        </section>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-2">
          {collections.map((collection) => {
            const coverUrl = coverUrlFor(collection);
            return (
              <li key={collection.id}>
                <Link
                  href={`/collections/${collection.id}`}
                  className={cn(
                    "group relative block aspect-3/4 overflow-hidden rounded-[1.35rem] bg-background shadow-soft ring-1 ring-border/40",
                    "outline-none transition-[transform,box-shadow] duration-300",
                    "hover:shadow-media focus-visible:ring-2 focus-visible:ring-primary/50",
                  )}
                >
                  {coverUrl ? (
                    <Image
                      src={coverUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 50vw, 280px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      unoptimized
                    />
                  ) : (
                    <div
                      className="absolute inset-0 bg-linear-to-br from-primary/35 via-muted to-background"
                      aria-hidden
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-black/15"
                    aria-hidden
                  />
                  <div className="relative z-10 flex h-full flex-col justify-end p-3.5 text-white">
                    <p className="line-clamp-2 font-display text-base font-semibold leading-snug tracking-tight">
                      {collection.name}
                    </p>
                    <p className="mt-1 text-xs text-white/75">
                      {collection._count.items} saved
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
