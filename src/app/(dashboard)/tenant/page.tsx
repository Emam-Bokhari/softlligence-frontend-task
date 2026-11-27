"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { QuotaMeter } from "@/components/shared/quota-meter";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { DemoAccountsBanner } from "@/components/shared/demo-accounts-banner";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { projectService } from "@/services/project.service";
import { subscriptionService } from "@/services/subscription.service";
import { analyticsService } from "@/services/analytics.service";
import { IProject, IPlanUsageMetrics, ITenantStats } from "@/types";
import {
  FolderGit2,
  Users,
  CreditCard,
  PlusCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Clock,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";

export default function TenantOverviewPage() {
  const [stats, setStats] = useState<ITenantStats | null>(null);
  const [projects, setProjects] = useState<IProject[]>([]);
  const [metrics, setMetrics] = useState<IPlanUsageMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTenantData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, projRes, planRes] = await Promise.all([
        analyticsService.getTenantStats(),
        projectService.getProjects().catch(() => ({ data: [] })),
        subscriptionService.getMyPlan().catch(() => ({ data: null })),
      ]);

      setStats(statsRes.data || null);
      setProjects(projRes.data || []);
      setMetrics(planRes.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTenantData();
  }, [fetchTenantData]);

  const activePlan = metrics?.plan;
  const projectCounts = stats?.projectCounts || {
    planning: 0,
    inProgress: 0,
    completed: 0,
    onHold: 0,
  };
  const totalProjects =
    projectCounts.planning +
    projectCounts.inProgress +
    projectCounts.completed +
    projectCounts.onHold;

  const teamCounts = stats?.teamCount || {
    total: 0,
    active: 0,
    inactive: 0,
  };

  const recentActivities = stats?.recentActivities || [];

  return (
    <div className="space-y-6">
      <DemoAccountsBanner />

      <PageHeader
        title="Organization Dashboard"
        description="Monitor your active subscription limits, team members, and ongoing project deliveries."
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild className="text-xs">
            <Link href="/tenant/subscription">
              <CreditCard className="w-3.5 h-3.5 mr-1.5" />
              Manage Subscription
            </Link>
          </Button>
          <Button size="sm" asChild className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
            <Link href="/tenant/projects">
              <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
              New Project
            </Link>
          </Button>
        </div>
      </PageHeader>

      {/* Subscription Quota Live Cards */}
      <Card className="border-indigo-100 bg-linear-to-r from-indigo-50/70 via-white to-purple-50/40">
        <CardContent className="p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-slate-900">
                  Plan: {activePlan?.name || "Free Starter"}
                </span>
                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                  {metrics?.hasActiveSubscription ? "Active" : "No Plan"}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                ${activePlan?.price || 0}/{activePlan?.duration || "monthly"} • Can Update Progress:{" "}
                <span className="font-semibold text-emerald-600">
                  {activePlan?.features?.canUpdateProgress ? "Yes" : "No"}
                </span>
              </p>
            </div>

            {/* Quota Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full lg:w-3/5">
              <QuotaMeter
                label="Team Members Limit"
                used={metrics?.usage?.users?.used || teamCounts.total}
                max={metrics?.usage?.users?.max || activePlan?.features?.maxUsers || 3}
                unit="Members"
              />
              <QuotaMeter
                label="Projects Limit"
                used={metrics?.usage?.projects?.used || totalProjects}
                max={metrics?.usage?.projects?.max || activePlan?.features?.maxProjects || 3}
                unit="Projects"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stat Cards from GET /analytics/tenant-stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Projects"
          value={loading ? "..." : totalProjects}
          description={`${projectCounts.inProgress} active in pipeline`}
          icon={FolderGit2}
          iconColor="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <StatCard
          title="Team Members"
          value={loading ? "..." : teamCounts.total}
          description={`${teamCounts.active} active members`}
          icon={Users}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard
          title="Completed Projects"
          value={loading ? "..." : projectCounts.completed}
          description="Milestones delivered"
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatCard
          title="Planning / On Hold"
          value={loading ? "..." : projectCounts.planning + projectCounts.onHold}
          description={`${projectCounts.planning} planning, ${projectCounts.onHold} on hold`}
          icon={Clock}
          iconColor="text-amber-600"
          bgColor="bg-amber-50"
        />
      </div>

      {/* Projects and Live Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects Table */}
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Recent Projects
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Track status and completion percentages
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild className="text-xs">
              <Link href="/tenant/projects">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading projects...</span>
              </div>
            ) : projects.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No projects created yet. Click &quot;New Project&quot; to begin.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-y border-slate-100 font-semibold uppercase">
                    <tr>
                      <th className="px-5 py-3">Project</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {projects.slice(0, 5).map((proj) => (
                      <tr key={proj._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">{proj.title}</div>
                          <div className="text-[11px] text-slate-400">
                            {proj.assignedUsers?.length || 0} member(s) assigned
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <ProjectStatusBadge status={proj.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2 w-32">
                            <Progress value={proj.progress} className="h-1.5 flex-1" />
                            <span className="text-slate-600 font-medium text-[11px]">
                              {proj.progress}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity Feed (recentActivities from GET /analytics/tenant-stats) */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-indigo-600" />
                Live Activities
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Latest updates in your organization
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="p-6 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading activities...</span>
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No recent activity recorded yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {recentActivities.map((act) => (
                  <div
                    key={act._id}
                    className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-slate-900 truncate">
                        {act.title || act.action}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {act.timestamp ? new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{act.message}</p>
                    {act.progress !== undefined && (
                      <div className="pt-1 flex items-center gap-2">
                        <Progress value={act.progress} className="h-1 flex-1" />
                        <span className="text-[10px] font-bold text-indigo-600">{act.progress}%</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
