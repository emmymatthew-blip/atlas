"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Copy, Mail, Share2, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  RedditIcon,
  TelegramIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/share/brand-icons";
import {
  buildShareUrl,
  copyShareLink,
  nativeShare,
  type SharePayload,
  type SharePlatformId,
} from "@/lib/share";
import { cn } from "@/lib/utils";

type ShareSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload: SharePayload;
  /** Optional discovery id for interaction tracking */
  discoveryId?: string;
};

type PlatformOption = {
  id: SharePlatformId;
  label: string;
  className: string;
  icon: ReactNode;
};

const PLATFORMS: PlatformOption[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    className: "bg-[#25D366] text-white",
    icon: <WhatsAppIcon />,
  },
  {
    id: "facebook",
    label: "Facebook",
    className: "bg-[#1877F2] text-white",
    icon: <FacebookIcon />,
  },
  {
    id: "x",
    label: "X",
    className: "bg-black text-white",
    icon: <XIcon />,
  },
  {
    id: "telegram",
    label: "Telegram",
    className: "bg-[#26A5E4] text-white",
    icon: <TelegramIcon />,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    className: "bg-[#0A66C2] text-white",
    icon: <LinkedInIcon />,
  },
  {
    id: "reddit",
    label: "Reddit",
    className: "bg-[#FF4500] text-white",
    icon: <RedditIcon />,
  },
  {
    id: "instagram",
    label: "Instagram",
    className:
      "bg-linear-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white",
    icon: <InstagramIcon />,
  },
  {
    id: "tiktok",
    label: "TikTok",
    className: "bg-black text-white",
    icon: <TikTokIcon />,
  },
  {
    id: "email",
    label: "Email",
    className: "bg-muted text-foreground",
    icon: <Mail className="size-5" />,
  },
  {
    id: "sms",
    label: "SMS",
    className: "bg-muted text-foreground",
    icon: <Smartphone className="size-5" />,
  },
  {
    id: "copy",
    label: "Copy link",
    className: "bg-muted text-foreground",
    icon: <Copy className="size-5" />,
  },
  {
    id: "native",
    label: "More",
    className: "bg-primary text-primary-foreground",
    icon: <Share2 className="size-5" />,
  },
];

async function trackShare(discoveryId?: string) {
  if (!discoveryId) return;
  await fetch(`/api/v1/discoveries/${discoveryId}/interactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "SHARE" }),
  }).catch(() => undefined);
}

export function ShareSheet({
  open,
  onOpenChange,
  payload,
  discoveryId,
}: ShareSheetProps) {
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function shareTo(platform: SharePlatformId) {
    try {
      if (
        platform === "copy" ||
        platform === "instagram" ||
        platform === "tiktok"
      ) {
        await copyShareLink(payload.url);
        toast.success(
          platform === "copy"
            ? "Link copied"
            : `Link copied — paste it in ${platform === "instagram" ? "Instagram" : "TikTok"}`,
        );
        await trackShare(discoveryId);
        onOpenChange(false);
        return;
      }

      if (platform === "native") {
        const shared = await nativeShare(payload);
        if (!shared) {
          await copyShareLink(payload.url);
          toast.success("Link copied");
        }
        await trackShare(discoveryId);
        onOpenChange(false);
        return;
      }

      const href = buildShareUrl(platform, payload);
      window.open(href, "_blank", "noopener,noreferrer");
      await trackShare(discoveryId);
      onOpenChange(false);
    } catch {
      // user cancelled native share
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[85vh] max-w-lg rounded-t-2xl px-4 pb-8 pt-2"
      >
        <SheetHeader className="pb-2 text-left">
          <SheetTitle>Share</SheetTitle>
          <SheetDescription className="line-clamp-2">
            {payload.title}
          </SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {PLATFORMS.filter(
            (platform) => platform.id !== "native" || canNativeShare,
          ).map((platform) => (
            <button
              key={platform.id}
              type="button"
              onClick={() => void shareTo(platform.id)}
              className="flex flex-col items-center gap-1.5 rounded-xl p-1.5 text-center transition-colors hover:bg-muted/70"
            >
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-full shadow-sm",
                  platform.className,
                )}
              >
                {platform.icon}
              </span>
              <span className="text-[11px] font-medium text-foreground">
                {platform.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            {payload.url}
          </p>
          <Button
            type="button"
            size="xs"
            variant="secondary"
            onClick={() => void shareTo("copy")}
          >
            Copy
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

type ShareButtonProps = {
  payload: SharePayload;
  discoveryId?: string;
  className?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  label?: string;
  iconOnly?: boolean;
};

/** Standalone share trigger + sheet for action bars / detail pages. */
export function ShareButton({
  payload,
  discoveryId,
  className,
  variant = "outline",
  size = "default",
  label = "Share",
  iconOnly = false,
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        aria-label="Share"
        onClick={() => setOpen(true)}
      >
        <Share2 className="size-4" />
        {iconOnly ? null : label}
      </Button>
      <ShareSheet
        open={open}
        onOpenChange={setOpen}
        payload={payload}
        discoveryId={discoveryId}
      />
    </>
  );
}
