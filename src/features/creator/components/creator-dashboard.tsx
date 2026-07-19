"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingState, ErrorState } from "@/components/common";
import type { CreatorAnalytics, CreatorProfilePublic } from "@/features/creator/types/creator";

export function CreatorDashboard() {
  const [profile, setProfile] = useState<CreatorProfilePublic | null>(null);
  const [analytics, setAnalytics] = useState<CreatorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collectionName, setCollectionName] = useState("My Abuja Food Guide");
  const [collectionDesc, setCollectionDesc] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, analyticsRes] = await Promise.all([
        fetch("/api/v1/creators/me"),
        fetch("/api/v1/creators/me/analytics"),
      ]);
      const me = await meRes.json();
      const analyticsPayload = await analyticsRes.json();
      if (!meRes.ok || !me.success) {
        throw new Error(me?.error?.message ?? "Activate creator profile first");
      }
      setProfile(me.data);
      if (analyticsRes.ok && analyticsPayload.success) {
        setAnalytics(analyticsPayload.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createCollection() {
    setSaving(true);
    try {
      const response = await fetch("/api/v1/creators/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: collectionName,
          description: collectionDesc || null,
          visibility: "PUBLIC",
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Could not create collection");
      }
      toast.success("Shareable collection created");
      if (payload.data.slug) {
        window.open(`/c/${payload.data.slug}`, "_blank");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading creator dashboard…" />;
  if (error || !profile) {
    return (
      <div className="atlas-optical-center mx-auto max-w-md space-y-3">
        <ErrorState message={error ?? "Not a creator"} />
        <Link
          href="/creator/become"
          className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
        >
          Become a creator
        </Link>
      </div>
    );
  }

  return (
    <div className="atlas-optical-center mx-auto w-full max-w-lg space-y-4 pb-24">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-semibold">Creator dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Measure discovery impact — views, saves, contacts, and trust.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {profile.username ? (
          <Link
            href={`/creator/${profile.username}`}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted"
          >
            View public profile
          </Link>
        ) : null}
        <Link
          href="/create"
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
        >
          Publish discovery
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          ["Views", analytics?.discoveryViews ?? profile.stats.views],
          ["Saves", analytics?.saves ?? profile.stats.saves],
          ["Shares", analytics?.shares ?? 0],
          ["Contacts", analytics?.contacts ?? 0],
          ["Followers", analytics?.followers ?? profile.stats.followers],
          ["Trust", analytics?.reputationScore ?? profile.reputationScore],
          ["Impact", analytics?.impactScore ?? 0],
          ["Published", analytics?.publishedDiscoveries ?? profile.stats.discoveries],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-2xl border border-border/70 p-4"
          >
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold">
              {typeof value === "number" ? value.toFixed?.(0) ?? value : value}
            </p>
          </div>
        ))}
      </div>

      {analytics?.localExpert || profile.localExpert ? (
        <p className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-sm">
          Local Expert badge earned — high-quality contributions with community engagement.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Local Expert unlocks with consistent quality discoveries, saves, and followers.
        </p>
      )}

      <section className="space-y-3 rounded-2xl border border-border/70 p-4">
        <h2 className="font-display text-lg font-semibold">Shareable collection</h2>
        <p className="text-xs text-muted-foreground">
          Example: &quot;Best places for students&quot; or &quot;Affordable services&quot;.
        </p>
        <div className="space-y-2">
          <Label htmlFor="col-name">Name</Label>
          <Input
            id="col-name"
            value={collectionName}
            onChange={(e) => setCollectionName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="col-desc">Description</Label>
          <Input
            id="col-desc"
            value={collectionDesc}
            onChange={(e) => setCollectionDesc(e.target.value)}
            placeholder="Curated for weekend explorers"
          />
        </div>
        <Button type="button" disabled={saving} onClick={() => void createCollection()}>
          {saving ? "Creating…" : "Create public collection"}
        </Button>
      </section>
    </div>
  );
}
