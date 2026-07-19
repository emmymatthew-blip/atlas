"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { LoadingState } from "@/components/common";

type Prefs = {
  discoveryAlerts: boolean;
  businessUpdates: boolean;
  eventReminders: boolean;
  marketingNotifications: boolean;
  pushEnabled: boolean;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
};

export function NotificationPreferencesForm() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void fetch("/api/v1/notifications/preferences")
      .then((r) => r.json())
      .then((payload) => {
        if (payload.success) setPrefs(payload.data);
      });
  }, []);

  async function save() {
    if (!prefs) return;
    setSaving(true);
    try {
      const response = await fetch("/api/v1/notifications/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Save failed");
      }
      setPrefs(payload.data);
      toast.success("Preferences saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (!prefs) return <LoadingState label="Loading preferences…" />;

  const toggles: Array<{ key: keyof Prefs; label: string; hint: string }> = [
    {
      key: "discoveryAlerts",
      label: "Discovery alerts",
      hint: "Deals and updates from businesses you follow or saved",
    },
    {
      key: "businessUpdates",
      label: "Business updates",
      hint: "Owner alerts: followers, contacts, performance",
    },
    {
      key: "eventReminders",
      label: "Event reminders",
      hint: "Upcoming events you care about",
    },
    {
      key: "marketingNotifications",
      label: "Marketing notifications",
      hint: "Off by default — Atlas avoids spam",
    },
    {
      key: "pushEnabled",
      label: "Push (foundation)",
      hint: "Provider not connected yet",
    },
    {
      key: "emailEnabled",
      label: "Email (foundation)",
      hint: "Summaries later",
    },
    {
      key: "whatsappEnabled",
      label: "WhatsApp Business API (foundation)",
      hint: "Not for customer chat — delivery channel stub",
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-border/70 p-4">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Notification preferences
        </h2>
        <p className="text-sm text-muted-foreground">
          Stay informed about valuable discoveries — nothing more.
        </p>
      </div>
      <ul className="space-y-3">
        {toggles.map((item) => (
          <li
            key={item.key}
            className="flex items-start justify-between gap-3 rounded-xl border border-border/60 px-3 py-2"
          >
            <div>
              <Label htmlFor={item.key}>{item.label}</Label>
              <p className="text-xs text-muted-foreground">{item.hint}</p>
            </div>
            <input
              id={item.key}
              type="checkbox"
              className="mt-1 size-4"
              checked={Boolean(prefs[item.key])}
              onChange={(e) =>
                setPrefs((prev) =>
                  prev ? { ...prev, [item.key]: e.target.checked } : prev,
                )
              }
            />
          </li>
        ))}
      </ul>
      <Button type="button" disabled={saving} onClick={() => void save()}>
        {saving ? "Saving…" : "Save preferences"}
      </Button>
    </div>
  );
}
