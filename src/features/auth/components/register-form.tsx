"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { extractAuthErrorMessage } from "@/features/auth/utils/auth-errors";
import { safeNextPath } from "@/features/auth/utils/safe-next-path";

async function readAuthPayload(response: Response) {
  const text = await response.text();
  if (!text.trim()) {
    return {
      ok: false as const,
      payload: null,
      message: "Server returned an empty response. Please try again.",
    };
  }

  try {
    const payload = JSON.parse(text) as Record<string, unknown>;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return {
        ok: false as const,
        payload: null,
        message: "Unexpected server response. Please try again.",
      };
    }
    // Bare `{}` or missing success flag
    if (!("success" in payload)) {
      return {
        ok: false as const,
        payload,
        message: "Unexpected server response. Please try again.",
      };
    }
    return { ok: true as const, payload, message: null };
  } catch {
    return {
      ok: false as const,
      payload: null,
      message: "Server returned invalid JSON. Please try again.",
    };
  }
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "signup",
          email,
          password,
          displayName: displayName || undefined,
        }),
      });

      const parsed = await readAuthPayload(response);
      if (!parsed.ok) {
        const message =
          typeof parsed.message === "string" && parsed.message.trim()
            ? parsed.message
            : "Unable to create your account.";
        setError(message);
        toast.error(message);
        return;
      }

      const payload = parsed.payload;

      if (!response.ok || payload.success !== true) {
        const message = extractAuthErrorMessage(
          payload,
          "Unable to create your account.",
        );
        setError(message);
        toast.error(message);
        return;
      }

      const data = (payload.data ?? null) as {
        emailConfirmationRequired?: boolean;
        sessionEstablished?: boolean;
        userId?: string;
      } | null;

      if (!data?.userId) {
        const message =
          "Account response was incomplete. Try signing in, or register again.";
        setError(message);
        toast.error(message);
        return;
      }

      if (data.emailConfirmationRequired || !data.sessionEstablished) {
        toast.success("Check your email to confirm your account, then sign in.");
        router.push("/login");
        router.refresh();
        return;
      }

      toast.success("Account created");
      router.push(safeNextPath(searchParams.get("next")));
      router.refresh();
    } catch {
      const message = "Network error. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border/70 shadow-[var(--shadow-soft)]">
      <CardHeader>
        <CardTitle className="font-display text-2xl">Create account</CardTitle>
        <CardDescription>
          Join Atlas and start discovering what matters.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display name</Label>
            <Input
              id="displayName"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Alex"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@gmail.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
            />
          </div>
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </Button>
          {loading ? (
            <p className="text-center text-xs text-muted-foreground">
              Hang tight — this can take a few seconds…
            </p>
          ) : null}
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
