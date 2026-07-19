/**
 * Creator monetization foundation — no payments yet.
 * Partnerships / sponsored discoveries / brand collaborations.
 */

export type CreatorMonetizationOpportunity = {
  type: "partnership" | "sponsored_discovery" | "brand_collaboration";
  status: "planned";
  description: string;
};

export function listCreatorMonetizationFoundations(): CreatorMonetizationOpportunity[] {
  return [
    {
      type: "partnership",
      status: "planned",
      description: "Local businesses partner with creators for authentic discovery.",
    },
    {
      type: "sponsored_discovery",
      status: "planned",
      description:
        "Labeled sponsored cards that still pass quality/relevance/trust gates.",
    },
    {
      type: "brand_collaboration",
      status: "planned",
      description: "Structured collab requests between brands and Local Experts.",
    },
  ];
}

export function createCreatorPayoutStub() {
  return {
    billingRequired: false,
    provider: null,
    message: "Creator payouts require payment integration (Milestone later).",
  };
}
