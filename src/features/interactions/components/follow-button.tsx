"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FollowButtonProps = {
  targetType: "USER" | "BUSINESS" | "CATEGORY" | "PLACE" | "LOCATION";
  targetId: string;
  className?: string;
  showCount?: boolean;
};

export function FollowButton({
  targetType,
  targetId,
  className,
  showCount = true,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch(
      `/api/v1/follows?targetType=${targetType}&targetId=${targetId}`,
    )
      .then((r) => r.json())
      .then((payload) => {
        if (!cancelled && payload.success) {
          setFollowing(Boolean(payload.data.following));
          setFollowers(Number(payload.data.followers ?? 0));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [targetType, targetId]);

  async function toggle() {
    setLoading(true);
    try {
      const response = await fetch("/api/v1/follows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message ?? "Could not update follow");
      }
      setFollowing(Boolean(payload.data.following));
      setFollowers(Number(payload.data.followers ?? followers));
      toast.success(payload.data.following ? "Following" : "Unfollowed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in to follow");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <Button
        type="button"
        variant={following ? "secondary" : "default"}
        size="sm"
        disabled={loading}
        onClick={() => void toggle()}
        aria-pressed={following}
      >
        {following ? "Following" : "Follow"}
      </Button>
      {showCount ? (
        <span className="text-xs text-muted-foreground">
          {followers} follower{followers === 1 ? "" : "s"}
        </span>
      ) : null}
    </div>
  );
}
