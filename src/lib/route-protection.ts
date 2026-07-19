/**
 * Server-side route protection helpers for layouts and pages.
 */

import { redirect } from "next/navigation";
import { getAuthUser, getCurrentUser, type SessionUser } from "@/lib/auth";

export async function requirePageAuth(nextPath?: string): Promise<void> {
  const authUser = await getAuthUser();
  if (!authUser) {
    const params = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${params}`);
  }
}

export async function requirePageUser(
  nextPath?: string,
): Promise<SessionUser> {
  await requirePageAuth(nextPath);
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
