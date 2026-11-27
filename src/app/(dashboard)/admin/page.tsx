"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RoleBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { DemoAccountsBanner } from "@/components/shared/demo-accounts-banner";
import { analyticsService } from "@/services/analytics.service";
import { subscriptionService } from "@/services/subscription.service";
import { IAdminStats, ISubscriptionPlan } from "@/types";
import {
  Building2,
  Users,
  FolderGit2,
  CreditCard,
  PlusCircle,
  ArrowRight,
  Loader2,
  PieChart,
  CheckCircle2,
  Clock,
  AlertCircle,
  PauseCircle,
} from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<IAdminStats | null>(null);
  const [plans, setPlans] = useState<ISubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, plansRes] = await Promise.all([
        analyticsService.getAdminStats(),
        subscriptionService.getAllPlans().catch(() => ({ data: [] })),
      ]);

      setStats(statsRes.data || null);
      setPlans(plansRes.data || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const recentSignups = stats?.recentSignups || [];
  const projectStats = stats?.projectsByStatus || {
    planning: 0,
    in_progress: 0,
    completed: 0,
    on_hold: 0,
  };

  return (
    <div className="space-y-6">
      <DemoAccountsBanner />

      <PageHeader
        title="Admin Overview"
        description="Live system-wide performance, tenant distribution, and subscription statistics."
      >
        <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
          <Link href="/admin/plans">
            <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
            Manage Plans
          </Link>
        </Button>
      </PageHeader>

      {/* Primary Metrics Row (from GET /analytics/admin-stats) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Tenants"
          value={loading ? "..." : stats?.totalTenants ?? 0}
          description="Organizations onboarded"
          icon={Building2}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard
          title="Total Users"
          value={loading ? "..." : stats?.totalUsers ?? 0}
          description="Total registered accounts"
          icon={Users}
          iconColor="text-purple-600"
          bgColor="bg-purple-50"
        />
        <StatCard
          title="Platform Projects"
          value={loading ? "..." : stats?.totalProjects ?? 0}
          description="Across all organizations"
          icon={FolderGit2}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatCard
          title="Subscription Plans"
          value={loading ? "..." : stats?.activePlansCount ?? plans.filter((p) => p.isActive).length}
          description="Configured active tiers"
          icon={CreditCard}
          iconColor="text-amber-600"
          bgColor="bg-amber-50"
        />
      </div>

      {/* Project Status Breakdown Row */}
      <Card className="border-slate-200">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-indigo-600" />
              Platform Project Status Distribution
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Breakdown of ongoing work across all tenants
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild className="text-xs text-slate-500 hover:text-slate-800">
            <Link href="/admin/projects">
              View All Projects <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg border border-slate-100 bg-sky-50/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block font-medium">Planning</span>
                <span className="text-lg font-bold text-slate-900">
                  {loading ? "..." : projectStats.planning}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-slate-100 bg-indigo-50/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block font-medium">In Progress</span>
                <span className="text-lg font-bold text-slate-900">
                  {loading ? "..." : projectStats.in_progress}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-slate-100 bg-emerald-50/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block font-medium">Completed</span>
                <span className="text-lg font-bold text-slate-900">
                  {loading ? "..." : projectStats.completed}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-slate-100 bg-amber-50/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <PauseCircle className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block font-medium">On Hold</span>
                <span className="text-lg font-bold text-slate-900">
                  {loading ? "..." : projectStats.on_hold}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two Column Layout: Recent Signups & Plans summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Registered Accounts (recentSignups from API) */}
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Recent Signups
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Latest registered accounts in the system
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild className="text-xs">
              <Link href="/admin/tenants-users">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading recent signups...</span>
              </div>
            ) : recentSignups.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No recent signups found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-y border-slate-100 font-semibold uppercase">
                    <tr>
                      <th className="px-5 py-3">Name</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentSignups.slice(0, 5).map((user) => (
                      <tr key={user._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">{user.name}</div>
                          <div className="text-[11px] text-slate-500">{user.email}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <RoleBadge role={user.role as any} />
                        </td>
                        <td className="px-4 py-3.5">
                          <UserStatusBadge status={user.status as any} />
                        </td>
                        <td className="px-4 py-3.5 text-slate-500">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Recent"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Plans Quick Status */}
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">
              Subscription Tiers
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Configured pricing & limits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading plans...</span>
              </div>
            ) : plans.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No plans found.</div>
            ) : (
              plans.map((plan) => (
                <div
                  key={plan._id}
                  className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-800">{plan.name}</span>
                    <span className="text-xs font-bold text-indigo-600">
                      ${plan.price}/{plan.duration}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{plan.description}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-600 pt-1 border-t border-slate-200/60">
                    <span>Max Users: <strong>{plan.features?.maxUsers || 0}</strong></span>
                    <span>•</span>
                    <span>Max Proj: <strong>{plan.features?.maxProjects || 0}</strong></span>
                  </div>
                </div>
              ))
            )}
            <Button variant="outline" size="sm" asChild className="w-full text-xs mt-2">
              <Link href="/admin/plans">Configure Plans & Limits</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
