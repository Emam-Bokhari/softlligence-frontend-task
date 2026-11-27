"use client";

import React from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { QuotaMeter } from "@/components/shared/quota-meter";
import { ProjectStatusBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MOCK_PROJECTS, MOCK_USERS, MOCK_TENANT_METRICS } from "@/lib/mock-data";
import {
  FolderGit2,
  Users,
  CreditCard,
  PlusCircle,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function TenantOverviewPage() {
  const orgProjects = MOCK_PROJECTS.filter((p) => {
    const tId = typeof p.tenantId === "object" ? p.tenantId._id : p.tenantId;
    return tId === "u-tenant-1";
  });

  const orgMembers = MOCK_USERS.filter((u) => u.tenantId === "u-tenant-1");
  const metrics = MOCK_TENANT_METRICS;

  return (
    <div className="space-y-6">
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
                  Plan: {metrics.plan?.name}
                </span>
                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-500">
                ${metrics.plan?.price}/{metrics.plan?.duration} • Can Update Progress:{" "}
                <span className="font-semibold text-emerald-600">Yes</span>
              </p>
            </div>

            {/* Quota Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full lg:w-3/5">
              <QuotaMeter
                label="Team Members Limit"
                used={metrics.usage.users.used}
                max={metrics.usage.users.max}
                unit="Members"
              />
              <QuotaMeter
                label="Projects Limit"
                used={metrics.usage.projects.used}
                max={metrics.usage.projects.max}
                unit="Projects"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Projects"
          value={orgProjects.length}
          description="In delivery pipeline"
          icon={FolderGit2}
          iconColor="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <StatCard
          title="Team Members"
          value={orgMembers.length}
          description="Assigned & active"
          icon={Users}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard
          title="Completed Projects"
          value={orgProjects.filter((p) => p.progress === 100).length}
          description="Milestones delivered"
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
      </div>

      {/* Projects and Team Quick View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects Table */}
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
                  {orgProjects.map((proj) => (
                    <tr key={proj._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{proj.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {proj.assignedUsers.length} member(s) assigned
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
          </CardContent>
        </Card>

        {/* Team Members List */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Team Roster
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                {orgMembers.length} active members
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild className="text-xs">
              <Link href="/tenant/team">Manage</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {orgMembers.map((member) => (
              <div
                key={member._id}
                className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-slate-50/50"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-800">{member.name}</div>
                  <div className="text-[11px] text-slate-500">{member.email}</div>
                </div>
                <UserStatusBadge status={member.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
