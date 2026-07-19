/**
 * Future business integrations foundation (inventory / POS / CRM).
 * No external connectors yet — stable API surface for partners later.
 */
export type BusinessIntegrationKind = "inventory" | "pos" | "crm";

export type BusinessIntegrationDescriptor = {
  kind: BusinessIntegrationKind;
  status: "planned";
  description: string;
  webhookPath: string;
};

export const BUSINESS_INTEGRATION_CATALOG: BusinessIntegrationDescriptor[] = [
  {
    kind: "inventory",
    status: "planned",
    description: "Sync product availability into Atlas discoveries",
    webhookPath: "/api/v1/businesses/{id}/integrations/inventory",
  },
  {
    kind: "pos",
    status: "planned",
    description: "Reflect in-store offers as time-bound discoveries",
    webhookPath: "/api/v1/businesses/{id}/integrations/pos",
  },
  {
    kind: "crm",
    status: "planned",
    description: "Export Atlas leads to your CRM (consent-aware)",
    webhookPath: "/api/v1/businesses/{id}/integrations/crm",
  },
];

export function listBusinessIntegrationFoundations() {
  return {
    version: 1,
    billingRequired: false,
    note: "Foundation only — connect partners after monetization.",
    integrations: BUSINESS_INTEGRATION_CATALOG,
  };
}
