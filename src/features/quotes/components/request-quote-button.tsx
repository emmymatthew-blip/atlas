"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trackClientEvent } from "@/features/analytics";

type RequestQuoteButtonProps = {
  discoveryId: string;
  businessId?: string | null;
  categoryId?: string | null;
  categorySlug?: string | null;
  serviceTitle?: string | null;
  className?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
  label?: string;
};

export function RequestQuoteButton({
  discoveryId,
  businessId,
  categoryId,
  categorySlug,
  serviceTitle,
  className,
  variant = "default",
  size = "default",
  label = "Request Quote",
}: RequestQuoteButtonProps) {
  return (
    <Link
      href={`/quote/request/${discoveryId}`}
      className={cn(buttonVariants({ variant, size }), "min-h-11", className)}
      onClick={() => {
        trackClientEvent({
          event: "quote_request_started",
          properties: {
            discovery_id: discoveryId,
            business_id: businessId ?? undefined,
            category_id: categoryId ?? undefined,
            source: "request_quote_button",
          },
        });
        trackClientEvent({
          event: "service_quote_clicked",
          properties: {
            discovery_id: discoveryId,
            business_id: businessId ?? undefined,
            category_id: categoryId ?? undefined,
            source: "request_quote_button",
          },
        });
        trackClientEvent({
          event: "quote_started",
          properties: {
            discovery_id: discoveryId,
            business_id: businessId ?? undefined,
            source: "request_quote_button",
          },
        });
      }}
    >
      <FileText className="size-4" aria-hidden />
      {label}
    </Link>
  );
}
