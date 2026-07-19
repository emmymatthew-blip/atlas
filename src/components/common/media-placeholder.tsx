import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type MediaPlaceholderProps = {
  label?: string;
  aspect?: "video" | "square" | "wide";
  className?: string;
};

const aspectClass = {
  video: "aspect-[9/16]",
  square: "aspect-square",
  wide: "aspect-[16/10]",
} as const;

export function MediaPlaceholder({
  label = "Media",
  aspect = "wide",
  className,
}: MediaPlaceholderProps) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-center rounded-2xl bg-muted text-muted-foreground shadow-[var(--shadow-media)]",
        aspectClass[aspect],
        className,
      )}
    >
      <div className="flex flex-col items-center gap-2">
        <ImageIcon className="size-6 opacity-70" />
        <span className="text-xs font-medium tracking-wide uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}
