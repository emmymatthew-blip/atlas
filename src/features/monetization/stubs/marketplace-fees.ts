/**
 * Marketplace revenue foundation — no checkout yet.
 */

export type FeeKind = "transaction" | "booking" | "lead";

export type FeeFoundation = {
  kind: FeeKind;
  takeRateBps: number | null;
  billingRequired: false;
  description: string;
};

export function listMarketplaceFeeFoundations(): FeeFoundation[] {
  return [
    {
      kind: "transaction",
      takeRateBps: null,
      billingRequired: false,
      description: "Optional future take-rate if Atlas ever facilitates payments.",
    },
    {
      kind: "booking",
      takeRateBps: null,
      billingRequired: false,
      description: "Booking fee foundation for services/events (not live).",
    },
    {
      kind: "lead",
      takeRateBps: null,
      billingRequired: false,
      description: "Lead fee option for high-intent WhatsApp contacts (not live).",
    },
  ];
}
