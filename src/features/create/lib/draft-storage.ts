/**
 * Local draft persistence for Create wizards (localStorage).
 */

import type { CreateContentType, CreateDraftEnvelope } from "./types";

const PREFIX = "atlas:create:draft:";

function key(contentType: CreateContentType, scope?: string) {
  return `${PREFIX}${contentType}${scope ? `:${scope}` : ""}`;
}

export function loadCreateDraft<T>(
  contentType: CreateContentType,
  scope?: string,
): CreateDraftEnvelope<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key(contentType, scope));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CreateDraftEnvelope<T>;
    if (parsed?.version !== 1 || parsed.contentType !== contentType) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCreateDraft<T>(
  contentType: CreateContentType,
  data: T,
  scope?: string,
): CreateDraftEnvelope<T> {
  const envelope: CreateDraftEnvelope<T> = {
    version: 1,
    contentType,
    updatedAt: Date.now(),
    data,
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(key(contentType, scope), JSON.stringify(envelope));
    } catch {
      // quota / private mode
    }
  }
  return envelope;
}

export function clearCreateDraft(
  contentType: CreateContentType,
  scope?: string,
) {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key(contentType, scope));
  } catch {
    // ignore
  }
}

export function formatDraftTimestamp(updatedAt: number) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(updatedAt));
  } catch {
    return new Date(updatedAt).toLocaleString();
  }
}
