import { Clock3, Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

export type BusinessContactField = {
  id: string;
  label: string;
  value: string;
  href?: string | null;
  kind: "phone" | "whatsapp" | "website" | "email" | "address" | "hours";
};

const ICONS = {
  phone: Phone,
  whatsapp: MessageCircle,
  website: Globe,
  email: Mail,
  address: MapPin,
  hours: Clock3,
} as const;

type BusinessContactProps = {
  fields: BusinessContactField[];
  /** Future: embed map when coords available */
  mapReady?: boolean;
  className?: string;
};

/** Contact & location — only populated fields. Map slot is future-ready. */
export function BusinessContact({
  fields,
  mapReady = false,
  className,
}: BusinessContactProps) {
  if (fields.length === 0 && !mapReady) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="business-contact-heading"
    >
      <h2
        id="business-contact-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Contact & location
      </h2>

      {fields.length > 0 ? (
        <ul className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
          {fields.map((field) => {
            const Icon = ICONS[field.kind];
            const content = (
              <>
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground">
                    {field.label}
                  </span>
                  <span className="block truncate text-sm font-medium text-foreground">
                    {field.value}
                  </span>
                </span>
              </>
            );

            return (
              <li key={field.id}>
                {field.href ? (
                  <a
                    href={field.href}
                    target={field.kind === "website" || field.kind === "whatsapp" ? "_blank" : undefined}
                    rel={
                      field.kind === "website" || field.kind === "whatsapp"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="flex min-h-14 items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="flex min-h-14 items-center gap-3 px-4 py-3">
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}

      {mapReady ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/30 text-sm text-muted-foreground">
          Map coming soon
        </div>
      ) : null}
    </section>
  );
}
