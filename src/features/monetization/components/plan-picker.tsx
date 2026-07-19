"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PLAN_CATALOG } from "@/features/monetization/utils/plan-catalog";
import { usePlans } from "@/features/monetization/hooks";
import { trackClientEvent } from "@/features/analytics/services/client-analytics";
import { cn } from "@/lib/utils";

type PlanPickerProps = {
  businessId: string;
  currentPlan?: string;
  onChanged?: () => void;
};

export function PlanPicker({
  businessId,
  currentPlan = "FREE",
  onChanged,
}: PlanPickerProps) {
  const { setPlan, loading } = usePlans(businessId);

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-display text-lg font-semibold">Business plans</h2>
        <p className="text-sm text-muted-foreground">
          Foundation only — no billing yet. Choose a plan to unlock tools.
        </p>
      </div>
      <div className="grid gap-3">
        {PLAN_CATALOG.map((plan) => {
          const active = currentPlan === plan.plan;
          return (
            <div
              key={plan.plan}
              className={cn(
                "rounded-2xl border p-4",
                active ? "border-primary bg-primary/5" : "border-border/70",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">
                    {plan.name}{" "}
                    {active ? (
                      <Badge variant="secondary" className="ml-1">
                        Current
                      </Badge>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {plan.priceLabel} · {plan.description}
                  </p>
                </div>
              </div>
              <ul className="mt-2 list-inside list-disc text-xs text-muted-foreground">
                {plan.features.slice(0, 5).map((feature) => (
                  <li key={feature}>{feature.replaceAll("_", " ")}</li>
                ))}
              </ul>
              {!active ? (
                <Button
                  type="button"
                  size="sm"
                  className="mt-3"
                  disabled={loading}
                  onClick={() => {
                    trackClientEvent({
                      event: "business_upgrade_viewed",
                      properties: {
                        business_id: businessId,
                        source: plan.plan,
                      },
                    });
                    void setPlan(plan.plan)
                      .then(() => {
                        toast.success(`Switched to ${plan.name} (foundation)`);
                        onChanged?.();
                      })
                      .catch((error: unknown) => {
                        toast.error(
                          error instanceof Error
                            ? error.message
                            : "Could not change plan",
                        );
                      });
                  }}
                >
                  {plan.plan === "FREE" ? "Downgrade" : "Upgrade foundation"}
                </Button>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
