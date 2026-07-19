"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BarChart3,
  CalendarDays,
  FileText,
  LayoutDashboard,
  LineChart,
  Megaphone,
  Settings,
  Sparkles,
  Users,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/common";
import { cn } from "@/lib/utils";
import type {
  BusinessGrowthInsights,
  BusinessWithRelations,
  CalendarItem,
  DashboardSection,
} from "@/features/business/types";
import { BusinessAiTools } from "@/features/ai/components/business-ai-tools";
import { buildTrustSignals } from "@/features/business/utils";
import {
  PlanPicker,
  PremiumInsightsPanel,
} from "@/features/monetization/components";
import { ProviderQuoteInbox } from "@/features/quotes/components";

type DiscoveryRow = {
  id: string;
  title: string;
  type: string;
  status: string;
};

type CampaignRow = {
  id: string;
  name: string;
  status: string;
  startsAt: string;
  endsAt: string;
  discovery: { id: string; title: string };
};

type LeadSummary = {
  total: number;
  byType: {
    whatsapp: number;
    phone: number;
    website: number;
    profileInterest: number;
    quoteRequest: number;
  };
};

const SECTIONS: Array<{
  id: DashboardSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "customers", label: "Customers", icon: Users },
  { id: "quotes", label: "Quotes", icon: FileText },
  { id: "content", label: "Content", icon: Newspaper },
  { id: "audience", label: "Audience", icon: LineChart },
  { id: "growth", label: "Growth", icon: BarChart3 },
  { id: "campaigns", label: "Campaigns", icon: Megaphone },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "settings", label: "Settings", icon: Settings },
];

export function BusinessDashboard() {
  const [section, setSection] = useState<DashboardSection>("overview");
  const [businesses, setBusinesses] = useState<BusinessWithRelations[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [insights, setInsights] = useState<BusinessGrowthInsights | null>(null);
  const [discoveries, setDiscoveries] = useState<DiscoveryRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [calendar, setCalendar] = useState<CalendarItem[]>([]);
  const [leads, setLeads] = useState<LeadSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiTips, setAiTips] = useState<string[]>([]);
  const [campaignName, setCampaignName] = useState("Promote top discovery");
  const [campaignDiscoveryId, setCampaignDiscoveryId] = useState("");
  const [scheduleDiscoveryId, setScheduleDiscoveryId] = useState("");
  const [scheduleAt, setScheduleAt] = useState("");
  const [saving, setSaving] = useState(false);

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

  const loadGrowth = useCallback(async (businessId: string) => {
    const [growthRes, discRes, campRes, calRes, leadRes] = await Promise.all([
      fetch(`/api/v1/businesses/${businessId}/growth`),
      fetch(`/api/v1/businesses/${businessId}/discoveries`),
      fetch(`/api/v1/businesses/${businessId}/campaigns`),
      fetch(`/api/v1/businesses/${businessId}/calendar`),
      fetch(`/api/v1/businesses/${businessId}/leads`),
    ]);
    const growth = await growthRes.json();
    const discs = await discRes.json();
    const camps = await campRes.json();
    const cal = await calRes.json();
    const leadPayload = await leadRes.json();

    if (growthRes.ok && growth.success) setInsights(growth.data);
    if (discRes.ok && discs.success) {
      const rows = (discs.data ?? []) as DiscoveryRow[];
      setDiscoveries(rows);
      setCampaignDiscoveryId((prev) => prev || rows[0]?.id || "");
      setScheduleDiscoveryId((prev) => prev || rows[0]?.id || "");
    }
    if (campRes.ok && camps.success) setCampaigns(camps.data ?? []);
    if (calRes.ok && cal.success) setCalendar(cal.data ?? []);
    if (leadRes.ok && leadPayload.success) setLeads(leadPayload.data);
  }, []);

  useEffect(() => {
    void loadBusinesses();
  }, [loadBusinesses]);

  useEffect(() => {
    if (!activeId) return;
    void loadGrowth(activeId);
  }, [activeId, loadGrowth]);

  async function createCampaign() {
    if (!activeId || !campaignDiscoveryId) return;
    setSaving(true);
    try {
      const startsAt = new Date();
      const endsAt = new Date(Date.now() + 7 * 86400000);
      const response = await fetch(`/api/v1/businesses/${activeId}/campaigns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discoveryId: campaignDiscoveryId,
          name: campaignName,
          locationHint: active?.location?.city ?? "Abuja",
          startsAt,
          endsAt,
          status: "ACTIVE",
          audience: { intent: "local_discovery" },
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Campaign failed");
      }
      toast.success("Campaign created (relevance-gated boost)");
      await loadGrowth(activeId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  async function startCampaign(campaignId: string) {
    if (!activeId) return;
    const response = await fetch(`/api/v1/businesses/${activeId}/campaigns`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start", campaignId }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      toast.error(payload?.error?.message ?? "Could not start");
      return;
    }
    toast.success("Campaign started");
    await loadGrowth(activeId);
  }

  async function scheduleDiscovery() {
    if (!activeId || !scheduleDiscoveryId || !scheduleAt) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/v1/businesses/${activeId}/calendar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discoveryId: scheduleDiscoveryId,
          scheduledAt: new Date(scheduleAt).toISOString(),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Schedule failed");
      }
      toast.success("Discovery scheduled");
      await loadGrowth(activeId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  async function askAi(
    aiAction:
      | "suggest_content_ideas"
      | "suggest_promotions"
      | "recommend_posting_times",
  ) {
    if (!activeId) return;
    const response = await fetch(`/api/v1/businesses/${activeId}/growth-tools`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ai_assist", aiAction }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      toast.error(payload?.error?.message ?? "AI unavailable");
      return;
    }
    setAiTips(payload.data.suggestions ?? []);
    toast.success("AI suggestions ready");
  }

  if (loading) return <LoadingState label="Loading business growth tools…" />;
  if (error) return <ErrorState message={error} />;
  if (!active) {
    return (
      <div className="atlas-optical-center mx-auto max-w-md space-y-3">
        <EmptyState
          title="No business yet"
          description="Create a business to unlock growth analytics and campaigns."
        />
        <div className="flex justify-center">
          <Link
            href="/business/create"
            className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            Create business
          </Link>
        </div>
      </div>
    );
  }

  const trust = buildTrustSignals(active);
  const overview = insights?.overview;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 pb-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Business growth
          </h1>
          <p className="text-sm text-muted-foreground">
            Better tools and insights — paid visibility never buys the top of feed alone.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Plan {overview?.plan ?? "FREE"}</Badge>
          <Badge variant="secondary">
            Growth {overview?.growthScore?.toFixed(0) ?? trust.completenessScore}
          </Badge>
          <Link
            href={`/business/${active.slug}`}
            className="inline-flex h-7 items-center rounded-lg border border-border px-2.5 text-[0.8rem] font-medium hover:bg-muted"
          >
            View profile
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
                "inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs transition-colors sm:text-sm",
                section === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/60",
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {section === "overview" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Profile visits", overview?.profileViews ?? 0],
              ["Discovery views", overview?.discoveryViews ?? 0],
              ["Saves", overview?.saves ?? 0],
              ["Shares", overview?.shares ?? 0],
              ["WhatsApp", overview?.whatsappClicks ?? 0],
              ["Leads", overview?.leads ?? 0],
              ["Website clicks", overview?.websiteClicks ?? 0],
              ["Phone clicks", overview?.phoneClicks ?? 0],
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
          <div className="rounded-2xl border border-border/70 p-4">
            <h2 className="font-display text-lg font-semibold">Top discoveries</h2>
            <ul className="mt-3 space-y-2">
              {(insights?.topDiscoveries ?? []).slice(0, 5).map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="truncate font-medium">{row.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {row.views}v · {row.saves}s · {row.contacts}c
                  </span>
                </li>
              ))}
              {!insights?.topDiscoveries?.length ? (
                <p className="text-sm text-muted-foreground">No performance data yet.</p>
              ) : null}
            </ul>
          </div>
          {insights?.recommendations?.length ? (
            <div className="rounded-2xl border border-border/70 p-4">
              <h2 className="font-display text-lg font-semibold">
                Growth recommendations
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {insights.recommendations.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {section === "customers" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              ["WhatsApp contacts", leads?.byType.whatsapp ?? 0],
              ["Phone clicks", leads?.byType.phone ?? 0],
              ["Website clicks", leads?.byType.website ?? 0],
              ["Profile interest", leads?.byType.profileInterest ?? 0],
              ["Quote requests", leads?.byType.quoteRequest ?? 0],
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
          <p className="text-sm text-muted-foreground">
            Total leads (30d): {leads?.total ?? 0}. Leads measure real interest — not vanity reach.
          </p>
        </div>
      ) : null}

      {section === "quotes" && active ? (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">Quote inbox</h2>
              <p className="text-sm text-muted-foreground">
                Respond to customer requests with professional quotes.
              </p>
            </div>
            <Link
              href="/business/quotes"
              className="text-sm text-primary hover:underline"
            >
              Open full inbox
            </Link>
          </div>
          <ProviderQuoteInbox businessId={active.id} />
        </div>
      ) : null}

      {section === "content" || section === "analytics" ? (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Content performance</h2>
          {discoveries.length === 0 ? (
            <EmptyState
              title="No discoveries"
              description="Publish discoveries to measure views, saves, and contacts."
            />
          ) : (
            <ul className="space-y-2">
              {(insights?.topDiscoveries?.length
                ? insights.topDiscoveries
                : discoveries.map((d) => ({
                    ...d,
                    views: 0,
                    saves: 0,
                    shares: 0,
                    contacts: 0,
                    score: 0,
                  }))
              ).map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border border-border/70 px-3 py-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{row.title}</p>
                    <Badge variant="outline">{row.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {row.type} · {row.views} views · {row.saves} saves ·{" "}
                    {row.shares} shares · {row.contacts} contacts
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {section === "audience" ? (
        <div className="space-y-4">
          <p className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-sm">
            {insights?.audience.summary ?? "Collecting audience signals…"}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border/70 p-4">
              <h3 className="text-sm font-semibold">Top locations</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {(insights?.audience.topLocations ?? []).map((row) => (
                  <li key={row.label}>
                    {row.label} · {row.count}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border/70 p-4">
              <h3 className="text-sm font-semibold">Peak hours</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {(insights?.audience.peakHours ?? []).map((row) => (
                  <li key={row.hour}>
                    {row.hour}:00 · {row.count} actions
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {section === "growth" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Completeness", insights?.growth.profileCompleteness],
              ["Content quality", insights?.growth.contentQuality],
              ["Engagement", insights?.growth.customerEngagement],
              ["Response", insights?.growth.responseActivity],
              ["Verification", insights?.growth.verification],
              ["Total score", insights?.growth.total],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-border/70 p-4"
              >
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-display text-2xl font-semibold">
                  {Number(value ?? 0).toFixed(0)}
                </p>
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded-2xl border border-border/70 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4" />
              <h3 className="font-semibold">Business AI assistant</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void askAi("recommend_posting_times")}
              >
                Posting times
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void askAi("suggest_content_ideas")}
              >
                Content ideas
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void askAi("suggest_promotions")}
              >
                Promotions
              </Button>
            </div>
            {aiTips.length ? (
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {aiTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      {section === "campaigns" ? (
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-border/70 p-4">
            <h2 className="font-display text-lg font-semibold">
              Promoted discovery (foundation)
            </h2>
            <p className="text-xs text-muted-foreground">
              Boosts are capped and require quality + relevance. No payments yet.
            </p>
            <div className="space-y-2">
              <Label>Campaign name</Label>
              <Input
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Discovery</Label>
              <select
                className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm"
                value={campaignDiscoveryId}
                onChange={(e) => setCampaignDiscoveryId(e.target.value)}
              >
                {discoveries.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
            <Button type="button" disabled={saving} onClick={() => void createCampaign()}>
              {saving ? "Creating…" : "Create campaign"}
            </Button>
          </div>
          <ul className="space-y-2">
            {campaigns.map((campaign) => (
              <li
                key={campaign.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/70 px-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{campaign.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {campaign.discovery.title} · {campaign.status}
                  </p>
                </div>
                {campaign.status !== "ACTIVE" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void startCampaign(campaign.id)}
                  >
                    Start
                  </Button>
                ) : (
                  <Badge>Active</Badge>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {section === "calendar" ? (
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-border/70 p-4">
            <h2 className="font-display text-lg font-semibold">Schedule discovery</h2>
            <div className="space-y-2">
              <Label>Discovery</Label>
              <select
                className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm"
                value={scheduleDiscoveryId}
                onChange={(e) => setScheduleDiscoveryId(e.target.value)}
              >
                {discoveries.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Publish at</Label>
              <Input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
              />
            </div>
            <Button type="button" disabled={saving} onClick={() => void scheduleDiscovery()}>
              Schedule
            </Button>
          </div>
          <ul className="space-y-2">
            {calendar.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="rounded-xl border border-border/70 px-3 py-3 text-sm"
              >
                <p className="font-medium">
                  {item.title}{" "}
                  <Badge variant="outline" className="ml-1">
                    {item.kind}
                  </Badge>
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.status} · {new Date(item.at).toLocaleString()}
                </p>
              </li>
            ))}
            {!calendar.length ? (
              <p className="text-sm text-muted-foreground">Calendar is empty.</p>
            ) : null}
          </ul>
        </div>
      ) : null}

      {section === "settings" ? (
        <div className="space-y-4">
          <PlanPicker
            businessId={active.id}
            currentPlan={overview?.plan ?? "FREE"}
            onChanged={() => {
              if (activeId) void loadGrowth(activeId);
            }}
          />
          <PremiumInsightsPanel businessId={active.id} />
          <BusinessAiTools
            businessId={active.id}
            name={active.name}
            description={active.description}
            category={active.category?.name}
          />
          <div className="rounded-2xl border border-border/70 p-4 text-sm text-muted-foreground">
            <p>
              Verification: {trust.verificationStatus} · Completeness{" "}
              {trust.completenessScore}%
            </p>
            <p className="mt-2">
              Billing is not connected yet. Promotions still require quality,
              relevance, and trust — money cannot buy the top of Discover.
            </p>
            <Link
              href="/business/create"
              className="mt-3 inline-flex text-primary hover:underline"
            >
              Manage another business
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
