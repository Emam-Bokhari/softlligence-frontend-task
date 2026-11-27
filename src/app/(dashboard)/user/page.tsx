"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { DemoAccountsBanner } from "@/components/shared/demo-accounts-banner";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { projectService } from "@/services/project.service";
import { analyticsService } from "@/services/analytics.service";
import { IProject, IUserStats } from "@/types";
import {
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  Loader2,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";

export default function UserOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<IUserStats | null>(null);
  const [projects, setProjects] = useState<IProject[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, projRes] = await Promise.all([
        analyticsService.getUserStats(),
        projectService.getProjects().catch(() => ({ data: [] })),
      ]);

      setStats(statsRes.data || null);
      setProjects(projRes.data || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const assignedTotal = stats?.assignedProjectsTotal ?? projects.length;
  const inProgressTotal = stats?.inProgressProjects ?? 0;
  const completedTotal = stats?.completedProjects ?? 0;
  const planningOrOther = Math.max(0, assignedTotal - inProgressTotal - completedTotal);

  const orgName =
    stats?.organizationInfo?.name ||
    (typeof user?.tenantId === "object" ? (user.tenantId as any)?.name : "Organization Workspace");

  const planName = stats?.organizationInfo?.planName || "Active Plan";

  return (
    <div className="space-y-6">
      <DemoAccountsBanner />

      <PageHeader
        title="Member Workspace"
        description="Track your personal project assignments, update milestone completion, and collaborate with your team."
      >
        <Button asChild size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
          <Link href="/user/projects">
            <CheckSquare className="w-3.5 h-3.5 mr-1.5" />
            My Projects
          </Link>
        </Button>
      </PageHeader>

      {/* Organization Context Banner (From GET /analytics/user-stats) */}
      <Card className="border-slate-200 bg-white">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Your Organization
              </span>
              <span className="font-bold text-sm text-slate-900">
                {orgName}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-100 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> {planName}
            </span>
            <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
              Active Member
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards (From GET /analytics/user-stats) */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Projects"
          value={loading ? "..." : assignedTotal}
          description="Your active workload"
          icon={CheckSquare}
          iconColor="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <StatCard
          title="In Progress"
          value={loading ? "..." : inProgressTotal}
          description="Ongoing deliveries"
          icon={Clock}
          iconColor="text-amber-600"
          bgColor="bg-amber-50"
        />
        <StatCard
          title="Completed"
          value={loading ? "..." : completedTotal}
          description="Delivered milestones"
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatCard
          title="Planning / Pending"
          value={loading ? "..." : planningOrOther}
          description="Upcoming sprints"
          icon={AlertCircle}
          iconColor="text-sky-600"
          bgColor="bg-sky-50"
        />
      </div>

      {/* Recent Assigned Projects Table */}
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900">
              Assigned Projects
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Initiatives delegated to you by your organization
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild className="text-xs">
            <Link href="/user/projects">
              View All <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>Loading assigned projects...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No projects assigned to you currently.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-y border-slate-100 font-semibold uppercase">
                  <tr>
                    <th className="px-5 py-3">Project Title</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Completion Progress</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projects.slice(0, 5).map((proj) => (
                    <tr key={proj._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{proj.title}</div>
                        <div className="text-[11px] text-slate-400 max-w-sm truncate">
                          {proj.description || "No description"}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <ProjectStatusBadge status={proj.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 w-36">
                          <Progress value={proj.progress} className="h-1.5 flex-1" />
                          <span className="text-slate-600 font-medium text-[11px]">
                            {proj.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button variant="outline" size="sm" asChild className="h-7 text-xs">
                          <Link href="/user/projects">Update</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
