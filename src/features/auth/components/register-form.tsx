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
import { postAuthAction } from "@/features/auth/utils/auth-fetch";
import { safeNextPath } from "@/features/auth/utils/safe-next-path";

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
      const result = await postAuthAction({
        action: "signup",
        email,
        password,
        displayName: displayName || undefined,
      });

      if (!result.ok) {
        setError(result.message);
        toast.error(result.message);
        return;
      }

      const data = result.data;
      if (!data?.userId) {
        const message =
          "Account response was incomplete. Try signing in, or register again.";
        setError(message);
        toast.error(message);
        return;
      }

      if (data.emailConfirmationRequired || !data.sessionEstablished) {
        toast.success(
          "Check your email to confirm your account, then sign in.",
        );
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
    <Card className="border-border/60 bg-card/80 shadow-[var(--shadow-soft)] backdrop-blur-sm">
      <CardHeader className="space-y-2 pb-2">
        <CardTitle className="font-display text-2xl tracking-tight">
          Create account
        </CardTitle>
        <CardDescription className="text-[0.9375rem] leading-relaxed">
          Join Atlas and publish what people nearby should discover.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit} noValidate>
        <CardContent className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display name</Label>
            <Input
              id="displayName"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Alex"
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-11 rounded-xl"
              aria-invalid={error ? true : undefined}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="password">Password</Label>
              <span className="text-xs text-muted-foreground">
                At least 8 characters
              </span>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="h-11 rounded-xl"
              aria-invalid={error ? true : undefined}
            />
          </div>
          {error ? (
            <p
              className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pt-2">
          <Button
            type="submit"
            className="h-11 w-full rounded-xl"
            disabled={loading}
          >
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
              href={
                searchParams.get("next")
                  ? `/login?next=${encodeURIComponent(searchParams.get("next")!)}`
                  : "/login"
              }
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
