"use client";

import { SaveButton } from "@/features/interactions/components/save-button";
import { ShareButton } from "@/components/share/share-sheet";
import { discoveryDetailHref } from "@/features/discovery/utils/href";
import { siteConfig } from "@/config/site";

type DiscoveryActionsProps = {
  discoveryId: string;
  title?: string;
  description?: string | null;
  type?: string;
};

/**
 * Compact Save + Share row. Report lives in DiscoveryDetail overflow menu.
 */
export function DiscoveryActions({
  discoveryId,
  title = "Atlas discovery",
  description,
  type = "POST",
}: DiscoveryActionsProps) {
  const path = discoveryDetailHref({ id: discoveryId, type });
  const url =
    typeof window !== "undefined" ? window.location.href : `${siteConfig.url}${path}`;

  return (
    <div className="flex items-center gap-2">
      <SaveButton
        targetType="DISCOVERY"
        targetId={discoveryId}
        size="icon"
        label={false}
        className="min-h-11 min-w-11"
      />
      <ShareButton
        className="min-h-11 min-w-11"
        size="icon"
        iconOnly
        discoveryId={discoveryId}
        payload={{
          url,
          title,
          text: description ?? title,
        }}
      />
    </div>
  );
}
