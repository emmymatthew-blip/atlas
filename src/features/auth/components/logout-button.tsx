"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { extractAuthErrorMessage } from "@/features/auth/utils/auth-errors";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type LogoutButtonProps = {
  className?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
};

export function LogoutButton({
  className,
  variant = "outline",
}: LogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onLogout() {
    setLoading(true);
    try {
      const response = await fetch("/api/v1/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signout" }),
      });
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        const message = extractAuthErrorMessage(payload, "Unable to sign out.");
        toast.error(message);
        return;
      }

      // Clear browser client storage as well when configured.
      if (isSupabaseConfigured()) {
        try {
          await createClient().auth.signOut();
        } catch {
          // Server cookies already cleared via API.
        }
      }

      toast.success("Signed out");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      className={className}
      disabled={loading}
      onClick={() => void onLogout()}
    >
      {loading ? "Signing out…" : "Sign out"}
    </Button>
  );
}
