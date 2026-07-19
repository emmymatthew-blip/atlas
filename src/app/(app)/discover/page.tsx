import { Feed } from "@/features/feed/components/feed";

export const metadata = {
  title: "Discover",
};

/**
 * Immersive full-viewport discovery feed — Atlas Pulse.
 * Desktop: optically centered in the viewport (offset half sidebar width).
 */
export default function DiscoverPage() {
  return (
    <div className="flex h-[calc(100dvh-var(--chrome-height))] w-full justify-center overflow-hidden bg-background md:h-dvh">
      <div className="atlas-optical-center h-full w-full max-w-md md:max-w-lg md:border-x md:border-border/50">
        <Feed />
      </div>
    </div>
  );
}
