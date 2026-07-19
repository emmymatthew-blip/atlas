"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState } from "@/components/common";
import { cn } from "@/lib/utils";

type Tab = "overview" | "users" | "businesses" | "discoveries" | "reports";

type OverviewData = {
  metrics: {
    users: { total: number; active7d: number };
    content: { discoveriesCreated: number; discoveryViews: number };
    business: { accounts: number; whatsappContacts: number };
    engagement: { saves: number; shares: number; follows: number };
  };
  openReports: number;
  recentAudit: Array<{
    id: string;
    action: string;
    createdAt: string;
    actor: { email: string | null; username: string | null };
  }>;
  users: Array<{
    id: string;
    email: string;
    username: string | null;
    role: string;
    status: string;
  }>;
  businesses: Array<{
    id: string;
    name: string;
    slug: string;
    verificationStatus: string;
    verified: boolean;
  }>;
  discoveries: Array<{
    id: string;
    title: string;
    type: string;
    status: string;
    visibility: string;
  }>;
};

type ReportRow = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  details: string | null;
  createdAt: string;
  reporter: { email: string; username: string | null };
};

export function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<OverviewData | null>(null);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewRes, reportsRes] = await Promise.all([
        fetch("/api/v1/admin/overview"),
        fetch("/api/v1/admin/reports"),
      ]);
      const overview = await overviewRes.json();
      const reportsPayload = await reportsRes.json();
      if (!overviewRes.ok || !overview.success) {
        throw new Error(overview?.error?.message ?? "Admin access required");
      }
      setData(overview.data);
      if (reportsPayload.success) setReports(reportsPayload.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function adminAction(path: string, body: Record<string, unknown>) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) {
      toast.error(payload?.error?.message ?? "Action failed");
      return;
    }
    toast.success("Action recorded");
    await load();
  }

  if (loading) return <LoadingState label="Loading admin…" />;
  if (error || !data) {
    return (
      <ErrorState
        title="Admin unavailable"
        message={error ?? "Not found"}
        onRetry={load}
      />
    );
  }

  const tabs: Array<[Tab, string]> = [
    ["overview", "Overview"],
    ["users", "Users"],
    ["businesses", "Businesses"],
    ["discoveries", "Discoveries"],
    ["reports", `Reports (${data.openReports})`],
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 pb-24">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Admin
        </h1>
        <p className="text-sm text-muted-foreground">
          Operations foundation — trust, moderation, and successful discoveries.
        </p>
        <Link
          href="/admin/monetization"
          className="mt-2 inline-flex text-sm text-primary hover:underline"
        >
          Monetization dashboard →
        </Link>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-border/70 p-1">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "shrink-0 rounded-lg px-3 py-2 text-sm",
              tab === id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted/60",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Users", data.metrics.users.total],
              ["Active 7d", data.metrics.users.active7d],
              ["Discoveries", data.metrics.content.discoveriesCreated],
              ["Views", data.metrics.content.discoveryViews],
              ["Businesses", data.metrics.business.accounts],
              ["WhatsApp contacts", data.metrics.business.whatsappContacts],
              ["Saves", data.metrics.engagement.saves],
              ["Follows", data.metrics.engagement.follows],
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
          <section className="space-y-2">
            <h2 className="text-sm font-medium">Recent audit log</h2>
            <ul className="space-y-2">
              {data.recentAudit.map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border border-border/70 px-3 py-2 text-sm"
                >
                  <span className="font-medium">{row.action}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {row.actor.email ?? row.actor.username} ·{" "}
                    {new Date(row.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {tab === "users" ? (
        <ul className="space-y-2">
          {data.users.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 px-3 py-3"
            >
              <div>
                <p className="font-medium">{user.email}</p>
                <p className="text-xs text-muted-foreground">
                  {user.role} · {user.status}
                </p>
              </div>
              {user.status !== "SUSPENDED" && user.role !== "ADMIN" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    void adminAction("/api/v1/admin/actions", {
                      action: "suspend_user",
                      userId: user.id,
                    })
                  }
                >
                  Suspend
                </Button>
              ) : (
                <Badge variant="outline">{user.status}</Badge>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "businesses" ? (
        <ul className="space-y-2">
          {data.businesses.map((business) => (
            <li
              key={business.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 px-3 py-3"
            >
              <div>
                <Link
                  href={`/business/${business.slug}`}
                  className="font-medium hover:underline"
                >
                  {business.name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {business.verificationStatus}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void adminAction("/api/v1/admin/actions", {
                      action: "review_business",
                      businessId: business.id,
                      verificationStatus: "PENDING",
                    })
                  }
                >
                  Review
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    void adminAction("/api/v1/admin/actions", {
                      action: "review_business",
                      businessId: business.id,
                      verificationStatus: "VERIFIED",
                    })
                  }
                >
                  Verify
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "discoveries" ? (
        <ul className="space-y-2">
          {data.discoveries.map((discovery) => (
            <li
              key={discovery.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 px-3 py-3"
            >
              <div>
                <p className="font-medium">{discovery.title}</p>
                <p className="text-xs text-muted-foreground">
                  {discovery.type} · {discovery.status} · {discovery.visibility}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  void adminAction("/api/v1/admin/actions", {
                    action: "hide_discovery",
                    discoveryId: discovery.id,
                  })
                }
              >
                Hide
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "reports" ? (
        <ul className="space-y-2">
          {reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reports yet.</p>
          ) : (
            reports.map((report) => (
              <li
                key={report.id}
                className="space-y-2 rounded-xl border border-border/70 px-3 py-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{report.reason}</Badge>
                  <Badge variant="outline">{report.status}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {report.targetType} · {report.reporter.email}
                  </span>
                </div>
                {report.details ? (
                  <p className="text-sm text-muted-foreground">{report.details}</p>
                ) : null}
                {report.status === "OPEN" || report.status === "REVIEWING" ? (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        void adminAction("/api/v1/admin/actions", {
                          action: "resolve_report",
                          reportId: report.id,
                          status: "RESOLVED",
                        })
                      }
                    >
                      Resolve
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        void adminAction("/api/v1/admin/actions", {
                          action: "resolve_report",
                          reportId: report.id,
                          status: "DISMISSED",
                        })
                      }
                    >
                      Dismiss
                    </Button>
                  </div>
                ) : null}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
