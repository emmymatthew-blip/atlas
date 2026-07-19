export type SharePayload = {
  url: string;
  title: string;
  text?: string | null;
};

export type SharePlatformId =
  | "whatsapp"
  | "facebook"
  | "x"
  | "telegram"
  | "linkedin"
  | "reddit"
  | "email"
  | "sms"
  | "instagram"
  | "tiktok"
  | "copy"
  | "native";

function encode(value: string) {
  return encodeURIComponent(value);
}

/** Build a share destination URL for a given platform. */
export function buildShareUrl(
  platform: Exclude<SharePlatformId, "copy" | "native" | "instagram" | "tiktok">,
  payload: SharePayload,
) {
  const url = payload.url;
  const title = payload.title;
  const text = payload.text?.trim() || title;
  const combined = `${text} ${url}`.trim();

  switch (platform) {
    case "whatsapp":
      return `https://wa.me/?text=${encode(combined)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encode(url)}`;
    case "x":
      return `https://twitter.com/intent/tweet?url=${encode(url)}&text=${encode(text)}`;
    case "telegram":
      return `https://t.me/share/url?url=${encode(url)}&text=${encode(text)}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encode(url)}`;
    case "reddit":
      return `https://www.reddit.com/submit?url=${encode(url)}&title=${encode(title)}`;
    case "email":
      return `mailto:?subject=${encode(title)}&body=${encode(combined)}`;
    case "sms":
      return `sms:?&body=${encode(combined)}`;
    default:
      return url;
  }
}

export async function copyShareLink(url: string) {
  await navigator.clipboard.writeText(url);
}

export async function nativeShare(payload: SharePayload) {
  if (!navigator.share) return false;
  await navigator.share({
    title: payload.title,
    text: payload.text ?? undefined,
    url: payload.url,
  });
  return true;
}
