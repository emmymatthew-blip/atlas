"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadingState, ErrorState } from "@/components/common";
import { cn } from "@/lib/utils";
import { trackEngagementAnalytics } from "@/features/interactions/utils/analytics";

type NotificationRow = {
  id: string;
  type: string;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
  data?: Record<string, unknown> | null;
};

export function NotificationCenter({ compact = false }: { compact?: boolean }) {
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/notifications");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Failed to load");
      }
      setNotifications(payload.data.notifications ?? []);
      setUnreadCount(payload.data.unreadCount ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function markRead(id: string) {
    await fetch(`/api/v1/notifications/${id}`, { method: "PATCH" });
    trackEngagementAnalytics({
      event: "notification_opened",
      notificationId: id,
    });
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, readAt: new Date().toISOString() } : n,
      ),
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }

  async function markAll() {
    await fetch("/api/v1/notifications", { method: "PATCH" });
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })),
    );
    setUnreadCount(0);
  }

  async function remove(id: string) {
    await fetch(`/api/v1/notifications/${id}`, { method: "DELETE" });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  if (loading) return <LoadingState label="Loading notifications…" />;
  if (error) {
    return (
      <ErrorState title="Notifications unavailable" message={error} onRetry={load} />
    );
  }

  return (
    <div className={cn("space-y-3", compact && "space-y-2")}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-medium">
            Notifications
            {unreadCount > 0 ? (
              <span className="ml-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
                {unreadCount}
              </span>
            ) : null}
          </h2>
        </div>
        {notifications.length > 0 ? (
          <Button type="button" size="sm" variant="ghost" onClick={() => void markAll()}>
            <CheckCheck className="size-4" />
            Mark all read
          </Button>
        ) : null}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="Relevant updates from businesses you follow will appear here — not spam."
        />
      ) : (
        <ul className="space-y-2">
          {notifications.map((item) => (
            <li
              key={item.id}
              className={cn(
                "rounded-xl border border-border/70 p-3",
                !item.readAt && "bg-primary/5",
              )}
            >
              <button
                type="button"
                className="w-full text-left"
                onClick={() => void markRead(item.id)}
              >
                <p className="text-sm font-medium">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.message}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {new Date(item.createdAt).toLocaleString()} · {item.type}
                </p>
              </button>
              <div className="mt-2 flex justify-end">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Delete notification"
                  onClick={() => void remove(item.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/activity?tab=alerts&prefs=1"
        className="block text-xs font-medium text-primary"
      >
        Notification preferences
      </Link>
    </div>
  );
}
