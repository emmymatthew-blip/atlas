/**
 * Shared create validation helpers (inline-friendly).
 */

export type FieldIssue = {
  field: string;
  message: string;
};

export function titleIssues(
  title: string,
  opts?: { minChars?: number; minWords?: number },
): FieldIssue[] {
  const minChars = opts?.minChars ?? 3;
  const minWords = opts?.minWords ?? 1;
  const trimmed = title.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const issues: FieldIssue[] = [];
  if (trimmed.length < minChars) {
    issues.push({
      field: "title",
      message: `Use at least ${minChars} characters`,
    });
  }
  if (words.length < minWords) {
    issues.push({
      field: "title",
      message: `Use at least ${minWords} word${minWords === 1 ? "" : "s"}`,
    });
  }
  return issues;
}

export function descriptionIssues(
  description: string,
  minChars = 10,
): FieldIssue[] {
  if (description.trim().length < minChars) {
    return [
      {
        field: "description",
        message: `Add a description (at least ${minChars} characters)`,
      },
    ];
  }
  return [];
}

export function whatsappIssues(
  whatsapp: string,
  required: boolean,
): FieldIssue[] {
  if (!required) return [];
  if (whatsapp.trim().length < 7) {
    return [{ field: "whatsapp", message: "Enter a valid WhatsApp number" }];
  }
  return [];
}

export function mediaReady(
  media: Array<{
    uploading?: boolean;
    url?: string | null;
    error?: string | null;
  }>,
  required = true,
) {
  const ok = (m: { uploading?: boolean; url?: string | null; error?: string | null }) =>
    !m.uploading && !m.error && Boolean(m.url);
  if (!required) return media.every(ok);
  return media.length > 0 && media.every(ok);
}

export function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
