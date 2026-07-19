"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FolderPlus } from "lucide-react";

type CollectionOption = {
  id: string;
  name: string;
};

type AddToCollectionButtonProps = {
  discoveryId: string;
};

export function AddToCollectionButton({
  discoveryId,
}: AddToCollectionButtonProps) {
  const [collections, setCollections] = useState<CollectionOption[]>([]);

  useEffect(() => {
    void fetch("/api/v1/collections")
      .then((r) => r.json())
      .then((payload) => {
        if (payload.success) {
          setCollections(
            (payload.data ?? []).map(
              (item: { id: string; name: string }) => ({
                id: item.id,
                name: item.name,
              }),
            ),
          );
        }
      })
      .catch(() => undefined);
  }, []);

  async function add(collectionId: string) {
    const response = await fetch(`/api/v1/collections/${collectionId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discoveryId, action: "add" }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      toast.error(payload?.error?.message ?? "Could not add");
      return;
    }
    toast.success("Added to collection");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted">
        <FolderPlus className="size-4" />
        Collection
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        {collections.length === 0 ? (
          <DropdownMenuItem disabled>No collections yet</DropdownMenuItem>
        ) : (
          collections.map((collection) => (
            <DropdownMenuItem
              key={collection.id}
              onClick={() => void add(collection.id)}
            >
              {collection.name}
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
