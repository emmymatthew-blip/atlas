/**
 * Payment provider catalog — documentation / selection only.
 * Do not initialize SDKs until business validation.
 */

export type PaymentProviderId = "stripe" | "paystack" | "flutterwave";

export type PaymentProviderFoundation = {
  id: PaymentProviderId;
  regions: string[];
  useCases: string[];
  status: "planned";
};

export function listPaymentProviderFoundations(): PaymentProviderFoundation[] {
  return [
    {
      id: "stripe",
      regions: ["US", "GB", "CA", "AU", "EU"],
      useCases: ["subscriptions", "invoices"],
      status: "planned",
    },
    {
      id: "paystack",
      regions: ["NG", "GH", "ZA"],
      useCases: ["subscriptions", "one_time"],
      status: "planned",
    },
    {
      id: "flutterwave",
      regions: ["NG", "KE", "GH", "UG"],
      useCases: ["subscriptions", "mobile_money"],
      status: "planned",
    },
  ];
}
