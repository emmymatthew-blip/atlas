"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type SaveButtonProps = {
  targetType: "DISCOVERY" | "BUSINESS";
  targetId: string;
  className?: string;
  size?: "default" | "sm" | "icon";
  label?: boolean;
};

export function SaveButton({
  targetType,
  targetId,
  className,
  size = "default",
  label = true,
}: SaveButtonProps) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch(
      `/api/v1/saves?targetType=${targetType}&targetId=${targetId}`,
    )
      .then((r) => r.json())
      .then((payload) => {
        if (!cancelled && payload.success) setSaved(Boolean(payload.data.saved));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [targetType, targetId]);

  async function toggle() {
    setLoading(true);
    try {
      const response = await fetch("/api/v1/saves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Could not update save");
      }
      setSaved(Boolean(payload.data.saved));
      toast.success(payload.data.saved ? "Saved" : "Removed from saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in to save");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={saved ? "default" : "outline"}
      size={size}
      className={cn(className)}
      disabled={loading}
      onClick={() => void toggle()}
      aria-pressed={saved}
      aria-label={saved ? "Remove save" : "Save"}
    >
      <Bookmark className={cn("size-4", saved && "fill-current")} />
      {label ? (saved ? "Saved" : "Save") : null}
    </Button>
  );
}
