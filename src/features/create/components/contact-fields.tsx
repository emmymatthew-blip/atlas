"use client";

import { Building2, Check, Eye, EyeOff, Mail, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type BusinessOption = {
  id: string;
  name: string;
  whatsapp?: string | null;
};

type CreateContactFieldsProps = {
  businesses: BusinessOption[];
  businessId: string;
  onBusinessChange: (id: string) => void;
  whatsapp: string;
  onWhatsappChange: (value: string) => void;
  showWhatsApp: boolean;
  onShowWhatsAppChange: (visible: boolean) => void;
  /** When false, WhatsApp is optional (e.g. events). */
  whatsappRequired?: boolean;
  expiresAt?: string;
  onExpiresAtChange?: (value: string) => void;
  expiresLabel?: string;
  expiresRequired?: boolean;
};

export function CreateContactFields({
  businesses,
  businessId,
  onBusinessChange,
  whatsapp,
  onWhatsappChange,
  showWhatsApp,
  onShowWhatsAppChange,
  whatsappRequired = true,
  expiresAt,
  onExpiresAtChange,
  expiresLabel = "Listing expiry (optional)",
  expiresRequired = false,
}: CreateContactFieldsProps) {
  return (
    <div className="space-y-4">
      {businesses.length > 0 ? (
        <div className="space-y-2">
          <Label>Business (optional)</Label>
          <div className="grid gap-2">
            {businesses.map((business) => {
              const selected = businessId === business.id;
              return (
                <button
                  key={business.id}
                  type="button"
                  onClick={() =>
                    onBusinessChange(selected ? "" : business.id)
                  }
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-2xl border px-3.5 text-left text-sm transition-colors",
                    selected
                      ? "border-primary bg-primary/5"
                      : "border-border/80 hover:bg-muted/40",
                  )}
                >
                  <Building2 className="size-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 font-medium">{business.name}</span>
                  {selected ? <Check className="size-4 text-primary" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-3 rounded-2xl border border-border/70 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">
              WhatsApp
              {!whatsappRequired ? (
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  (optional)
                </span>
              ) : null}
            </p>
            <p className="text-xs text-muted-foreground">
              How people reach you from Atlas
            </p>
          </div>
          <button
            type="button"
            aria-pressed={showWhatsApp}
            onClick={() => onShowWhatsAppChange(!showWhatsApp)}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium",
              showWhatsApp
                ? "border-primary/40 bg-primary/10 text-foreground"
                : "border-border text-muted-foreground",
            )}
          >
            {showWhatsApp ? (
              <>
                <Eye className="size-3.5" /> Visible
              </>
            ) : (
              <>
                <EyeOff className="size-3.5" /> Hidden
              </>
            )}
          </button>
        </div>
        <Input
          value={whatsapp}
          onChange={(event) => onWhatsappChange(event.target.value)}
          placeholder="+234…"
          className="h-11 rounded-xl"
          disabled={!showWhatsApp}
        />
        {whatsappRequired && !showWhatsApp ? (
          <p className="text-xs text-amber-500/90">
            WhatsApp must be visible to publish this listing.
          </p>
        ) : null}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl border border-dashed border-border/70 p-3.5 opacity-70">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Phone className="size-4" />
            Phone
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
              Soon
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Direct call visibility is coming next.
          </p>
        </div>
        <div className="rounded-2xl border border-dashed border-border/70 p-3.5 opacity-70">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Mail className="size-4" />
            Email
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
              Soon
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Optional email contact is on the roadmap.
          </p>
        </div>
      </div>

      {onExpiresAtChange ? (
        <div className="space-y-2">
          <Label htmlFor="create-expires">
            {expiresLabel}
            {expiresRequired ? " *" : ""}
          </Label>
          <Input
            id="create-expires"
            type="datetime-local"
            value={expiresAt ?? ""}
            onChange={(event) => onExpiresAtChange(event.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
      ) : null}
    </div>
  );
}
