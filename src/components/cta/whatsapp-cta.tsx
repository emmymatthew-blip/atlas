"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type WhatsAppCtaProps = {
  href: string;
  label?: string;
  onClick?: () => void;
  className?: string;
  /** feed = compact floating pill; bar = full-width sticky; inline = card */
  variant?: "feed" | "bar" | "inline";
};

/**
 * Premium contact CTA — “Connect with this opportunity”.
 */
export function WhatsAppCta({
  href,
  label = "Connect on WhatsApp",
  onClick,
  className,
  variant = "inline",
}: WhatsAppCtaProps) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={cn(
        "group relative inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 overflow-hidden font-semibold outline-none focus-visible:ring-3 focus-visible:ring-primary/50",
        variant === "feed" &&
          "rounded-full bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-[0_0_24px_rgba(255,55,95,0.4)]",
        variant === "bar" &&
          "w-full rounded-xl bg-primary px-4 text-sm text-primary-foreground shadow-[0_0_28px_rgba(255,55,95,0.35)]",
        variant === "inline" &&
          "w-full rounded-xl bg-primary px-4 text-sm text-primary-foreground",
        className,
      )}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[var(--motion-base)] group-hover:opacity-100"
        style={{ backgroundImage: "var(--atlas-glow)" }}
        aria-hidden
      />
      <span className="relative inline-flex items-center gap-2">
        <MessageCircle className="size-4" aria-hidden />
        {label}
      </span>
    </motion.a>
  );
}
