"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CREATOR_TYPE_LABELS } from "@/features/creator/types/creator";
import type { CreatorType } from "@/generated/prisma/client";

const TYPES = Object.keys(CREATOR_TYPE_LABELS) as CreatorType[];

export function BecomeCreatorForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [creatorType, setCreatorType] =
    useState<CreatorType>("COMMUNITY_EXPLORER");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [creatorBio, setCreatorBio] = useState("");
  const [categories, setCategories] = useState("food, events");
  const [locations, setLocations] = useState("Abuja");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/v1/creators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorType,
          username: username || null,
          displayName: displayName || null,
          creatorBio: creatorBio || null,
          creatorCategories: categories
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          creatorLocations: locations
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Could not activate creator");
      }
      toast.success("Creator profile activated");
      const uname = payload.data.username;
      router.push(uname ? `/creator/${uname}` : "/creator/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="atlas-optical-center mx-auto w-full max-w-md space-y-4 pb-24">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-semibold">Become a creator</h1>
        <p className="text-sm text-muted-foreground">
          Contribute discoveries that help people find real opportunities — not
          chase vanity metrics.
        </p>
      </header>

      <div className="space-y-2">
        <Label>Creator type</Label>
        <div className="grid gap-2">
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setCreatorType(type)}
              className={`rounded-xl border px-3 py-2 text-left text-sm ${
                creatorType === type
                  ? "border-primary bg-primary/5"
                  : "border-border/70"
              }`}
            >
              {CREATOR_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="abuja_explorer"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="displayName">Display name</Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Ada from Wuse"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="bio">Creator bio</Label>
        <textarea
          id="bio"
          value={creatorBio}
          onChange={(e) => setCreatorBio(e.target.value)}
          rows={4}
          className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm"
          placeholder="I share affordable food and weekend plans in Abuja."
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="categories">Categories (comma separated)</Label>
        <Input
          id="categories"
          value={categories}
          onChange={(e) => setCategories(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="locations">Locations (comma separated)</Label>
        <Input
          id="locations"
          value={locations}
          onChange={(e) => setLocations(e.target.value)}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Activating…" : "Activate creator profile"}
      </Button>
    </form>
  );
}
