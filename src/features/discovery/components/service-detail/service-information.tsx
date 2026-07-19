import { cn } from "@/lib/utils";

export type ServiceInfoField = {
  label: string;
  value: string;
};

type ServiceInformationProps = {
  fields: ServiceInfoField[];
  className?: string;
};

/** Only populated fields are passed in — empty rows never render. */
export function ServiceInformation({
  fields,
  className,
}: ServiceInformationProps) {
  if (fields.length === 0) return null;

  return (
    <section
      className={cn("space-y-3", className)}
      aria-labelledby="service-info-heading"
    >
      <h2
        id="service-info-heading"
        className="font-display text-lg font-semibold tracking-tight"
      >
        Service information
      </h2>
      <dl className="divide-y divide-border/40 overflow-hidden rounded-2xl border border-border/50 bg-surface/80">
        {fields.map((field) => (
          <div
            key={field.label}
            className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-3 px-4 py-3.5"
          >
            <dt className="text-sm text-muted-foreground">{field.label}</dt>
            <dd className="text-sm font-medium text-foreground">{field.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
