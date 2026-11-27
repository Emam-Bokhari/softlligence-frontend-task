"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QuotaMeter } from "@/components/shared/quota-meter";
import { SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { subscriptionService } from "@/services/subscription.service";
import { ISubscriptionPlan, IPlanUsageMetrics, SUBSCRIPTION_STATUS } from "@/types";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";

export default function TenantSubscriptionPage() {
  const [plans, setPlans] = useState<ISubscriptionPlan[]>([]);
  const [metrics, setMetrics] = useState<IPlanUsageMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const fetchSubscriptionData = useCallback(async () => {
    setLoading(true);
    try {
      const [allPlansRes, myPlanRes] = await Promise.all([
        subscriptionService.getAllPlans(),
        subscriptionService.getMyPlan().catch(() => ({ data: null })),
      ]);

      setPlans(allPlansRes.data || []);
      setMetrics(myPlanRes.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptionData();
  }, [fetchSubscriptionData]);

  const activePlan = metrics?.plan;
  const activePlanId = activePlan?._id;

  const handlePurchasePlan = async (plan: ISubscriptionPlan) => {
    setPurchasingId(plan._id);
    try {
      await subscriptionService.purchasePlan(plan._id);
      toast.success(
        `Plan successfully upgraded to "${plan.name}"! Your new quotas are now active.`
      );
      fetchSubscriptionData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPurchasingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription & Plan Quotas"
        description="Monitor real-time resource utilization, team quotas, and upgrade your organization subscription."
      />

      {/* Active Subscription Summary */}
      <Card className="border-indigo-200 bg-linear-to-br from-indigo-50/60 via-white to-purple-50/40">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-xl font-bold text-slate-900">
                  Current Plan: {activePlan?.name || "No Plan Assigned"}
                </CardTitle>
                <SubscriptionStatusBadge
                  status={metrics?.status || SUBSCRIPTION_STATUS.ACTIVE}
                />
              </div>
              <CardDescription className="text-xs text-slate-500 mt-1">
                {activePlan?.description || "Subscribe to a plan below to unlock project & member limits"}
              </CardDescription>
            </div>
            {activePlan && (
              <div className="text-left sm:text-right">
                <span className="text-2xl font-extrabold text-indigo-700">
                  ${activePlan.price}
                </span>
                <span className="text-xs text-slate-500">/{activePlan.duration}</span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-200/60">
            <QuotaMeter
              label="Team Member Quota"
              used={metrics?.usage?.users?.used || 0}
              max={metrics?.usage?.users?.max || activePlan?.features?.maxUsers || 3}
              unit="Users"
            />
            <QuotaMeter
              label="Project Quota"
              used={metrics?.usage?.projects?.used || 0}
              max={metrics?.usage?.projects?.max || activePlan?.features?.maxProjects || 3}
              unit="Projects"
            />
          </div>
        </CardContent>
      </Card>

      {/* Available Plans Grid (GET /subscription-plans & POST /subscription-plans/purchase) */}
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Available Subscription Tiers</h2>
          <p className="text-xs text-slate-500">
            Upgrade or change billing cycles anytime. Quotas are upgraded immediately upon selection.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>Loading subscription tiers...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {plans.map((plan) => {
              const isCurrent = plan._id === activePlanId;
              const isPurchasing = purchasingId === plan._id;

              return (
                <Card
                  key={plan._id}
                  className={`border relative flex flex-col justify-between ${
                    isCurrent
                      ? "border-indigo-600 ring-2 ring-indigo-600/20 shadow-md bg-white"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow-xs">
                      Current Active Plan
                    </div>
                  )}

                  <div>
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {plan.name}
                      </CardTitle>
                      <CardDescription className="text-xs min-h-[32px]">
                        {plan.description}
                      </CardDescription>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-slate-900">
                          ${plan.price}
                        </span>
                        <span className="text-xs text-slate-500">/{plan.duration}</span>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3 text-xs">
                      <div className="space-y-2 border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-2 text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Up to <strong>{plan.features?.maxUsers || 0}</strong> Team Members</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Up to <strong>{plan.features?.maxProjects || 0}</strong> Active Projects</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            {plan.features?.canUpdateProgress
                              ? "Member Progress Updates Enabled"
                              : "No Progress Updates"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Automated Invitation Emails</span>
                        </div>
                      </div>
                    </CardContent>
                  </div>

                  <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                    <Button
                      onClick={() => handlePurchasePlan(plan)}
                      disabled={isCurrent || isPurchasing}
                      className={`w-full text-xs font-semibold ${
                        isCurrent
                          ? "bg-slate-200 text-slate-600 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white"
                      }`}
                    >
                      {isPurchasing
                        ? "Processing..."
                        : isCurrent
                        ? "Active Tier"
                        : `Upgrade to ${plan.name}`}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
