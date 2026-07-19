"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BarChart3,
  LayoutDashboard,
  Newspaper,
  Settings,
  Plus,
  Trash2,
  ExternalLink,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/common";
import { cn } from "@/lib/utils";
import type {
  BusinessAnalytics,
  BusinessWithRelations,
  DashboardSection,
} from "@/features/business/types";
import { buildTrustSignals } from "@/features/business/utils";
import { BusinessAiTools } from "@/features/ai/components/business-ai-tools";

type DiscoveryRow = {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string;
};

const SECTIONS: Array<{
  id: DashboardSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "content", label: "Content", icon: Newspaper },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export function BusinessDashboard() {
  const [section, setSection] = useState<DashboardSection>("overview");
  const [businesses, setBusinesses] = useState<BusinessWithRelations[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<BusinessAnalytics | null>(null);
  const [discoveries, setDiscoveries] = useState<DiscoveryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [website, setWebsite] = useState("");
  const [openingHoursText, setOpeningHoursText] = useState("");

  const active = businesses.find((b) => b.id === activeId) ?? null;

  const loadBusinesses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/businesses");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Failed to load businesses");
      }
      const list = (payload.data ?? []) as BusinessWithRelations[];
      setBusinesses(list);
      setActiveId((prev) => prev ?? list[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBusinesses();
  }, [loadBusinesses]);

  useEffect(() => {
    if (!active) return;
    setName(active.name);
    setDescription(active.description ?? "");
    setWhatsapp(active.whatsapp ?? "");
    setWebsite(active.website ?? "");
    const hours = active.openingHours as Record<string, string> | null;
    setOpeningHoursText(
      hours
        ? Object.entries(hours)
            .map(([day, value]) => `${day}: ${value}`)
            .join("\n")
        : "",
    );
  }, [active]);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;

    void Promise.all([
      fetch(`/api/v1/businesses/${activeId}/analytics`).then((r) => r.json()),
      fetch(`/api/v1/businesses/${activeId}/discoveries`).then((r) => r.json()),
    ]).then(([analyticsPayload, discoveriesPayload]) => {
      if (cancelled) return;
      if (analyticsPayload.success) setAnalytics(analyticsPayload.data);
      if (discoveriesPayload.success) {
        setDiscoveries(discoveriesPayload.data ?? []);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeId, section]);

  async function saveSettings() {
    if (!activeId) return;
    setSaving(true);
    try {
      const openingHours: Record<string, string> = {};
      openingHoursText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => {
          const [day, ...rest] = line.split(":");
          if (day && rest.length) {
            openingHours[day.trim().toLowerCase()] = rest.join(":").trim();
          }
        });

      const response = await fetch(`/api/v1/businesses/${activeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          whatsapp,
          website: website || null,
          openingHours:
            Object.keys(openingHours).length > 0 ? openingHours : null,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Save failed");
      }
      toast.success("Business updated");
      await loadBusinesses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function deleteDiscovery(id: string) {
    if (!confirm("Delete this discovery?")) return;
    const response = await fetch(`/api/v1/discoveries/${id}`, {
      method: "DELETE",
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      toast.error(payload?.error?.message ?? "Delete failed");
      return;
    }
    toast.success("Discovery deleted");
    setDiscoveries((prev) => prev.filter((d) => d.id !== id));
  }

  if (loading) return <LoadingState label="Loading business dashboard…" />;
  if (error) {
    return (
      <ErrorState title="Dashboard unavailable" message={error} onRetry={loadBusinesses} />
    );
  }

  if (!active) {
    return (
      <div className="space-y-4">
        <EmptyState
          title="No business yet"
          description="Create a business profile to publish discoveries and measure WhatsApp contacts."
          actionLabel="Create business"
          onAction={() => {
            window.location.href = "/business/create";
          }}
        />
      </div>
    );
  }

  const trust = buildTrustSignals(active);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 pb-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Business dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Measure discovery actions and WhatsApp contacts — not directory listings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/${active.slug}`}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted"
          >
            <ExternalLink className="size-3.5" />
            View profile
          </Link>
          <Link
            href="/create/product"
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted"
          >
            Product
          </Link>
          <Link
            href="/create/event"
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted"
          >
            Event
          </Link>
          <Link
            href="/create"
            className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground hover:bg-primary/80"
          >
            <Plus className="size-3.5" />
            Discovery
          </Link>
        </div>
      </div>

      {businesses.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto">
          {businesses.map((business) => (
            <Button
              key={business.id}
              type="button"
              size="sm"
              variant={business.id === activeId ? "default" : "outline"}
              onClick={() => setActiveId(business.id)}
            >
              {business.name}
            </Button>
          ))}
        </div>
      ) : null}

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-border/70 p-1">
        {SECTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm transition-colors",
                section === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/60",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {section === "overview" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border/70 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-semibold">{active.name}</h2>
              {trust.verified ? (
                <Badge variant="secondary" className="gap-1">
                  <BadgeCheck className="size-3.5" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline">{trust.verificationStatus}</Badge>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Completeness {trust.completenessScore}% · Account age{" "}
              {trust.accountAgeDays} days
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {[
              ["Profile views", analytics?.profileViews ?? 0],
              ["Discovery views", analytics?.discoveryViews ?? 0],
              ["Saves", analytics?.saves ?? 0],
              ["Shares", analytics?.shares ?? 0],
              ["WhatsApp clicks", analytics?.whatsappClicks ?? 0],
              ["Discoveries", analytics?.discoveryCount ?? discoveries.length],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-border/70 p-4"
              >
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {section === "content" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Your discoveries</h2>
            <div className="flex gap-2">
              <Link
                href="/create/product"
                className="inline-flex h-7 items-center rounded-lg border border-border px-2.5 text-[0.8rem] font-medium"
              >
                Product
              </Link>
              <Link
                href="/create/event"
                className="inline-flex h-7 items-center rounded-lg border border-border px-2.5 text-[0.8rem] font-medium"
              >
                Event
              </Link>
              <Link
                href="/create"
                className="inline-flex h-7 items-center rounded-lg bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground"
              >
                Create
              </Link>
            </div>
          </div>
          {discoveries.length === 0 ? (
            <EmptyState
              title="No discoveries yet"
              description="Publish products, deals, services, or updates owned by this business."
            />
          ) : (
            <ul className="space-y-2">
              {discoveries.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 px-3 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/discoveries/${item.id}`}
                      className="block truncate font-medium"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {item.type} · {item.status}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Link
                      href={`/discoveries/${item.id}`}
                      aria-label="Open"
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border hover:bg-muted"
                    >
                      <ExternalLink className="size-4" />
                    </Link>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Delete"
                      onClick={() => void deleteDiscovery(item.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {section === "analytics" ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Last {analytics?.periodDays ?? 30} days · discovery actions + contacts
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Business profile views", analytics?.profileViews ?? 0],
              ["Discovery views", analytics?.discoveryViews ?? 0],
              ["Saves", analytics?.saves ?? 0],
              ["Shares", analytics?.shares ?? 0],
              ["WhatsApp clicks", analytics?.whatsappClicks ?? 0],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-border/70 p-4"
              >
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 font-display text-3xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {section === "settings" ? (
        <div className="space-y-4">
          <BusinessAiTools
            businessId={active.id}
            name={name || active.name}
            description={description}
            category={active.category?.name}
            onApplyDescription={(value) => setDescription(value)}
          />
          <div className="space-y-4 rounded-2xl border border-border/70 p-4">
          <div className="space-y-2">
            <Label htmlFor="dash-name">Business name</Label>
            <Input
              id="dash-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dash-description">Description</Label>
            <textarea
              id="dash-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dash-whatsapp">WhatsApp</Label>
            <Input
              id="dash-whatsapp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dash-website">Website</Label>
            <Input
              id="dash-website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dash-hours">Opening hours</Label>
            <textarea
              id="dash-hours"
              value={openingHoursText}
              onChange={(e) => setOpeningHoursText(e.target.value)}
              rows={5}
              placeholder={"monday: 09:00-17:00\ntuesday: 09:00-17:00"}
              className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Verification status: {trust.verificationStatus} (workflow coming later)
          </p>
          <Button type="button" disabled={saving} onClick={() => void saveSettings()}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
