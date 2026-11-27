"use client";

import React from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RoleBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { MOCK_USERS, MOCK_PROJECTS, MOCK_PLANS } from "@/lib/mock-data";
import { USER_ROLES } from "@/types";
import {
  Building2,
  Users,
  FolderGit2,
  CreditCard,
  PlusCircle,
  ArrowRight,
} from "lucide-react";

export default function AdminOverviewPage() {
  const tenants = MOCK_USERS.filter((u) => u.role === USER_ROLES.TENANT);
  const regularUsers = MOCK_USERS.filter((u) => u.role === USER_ROLES.USER);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="System-wide performance, tenant distribution, and subscription statistics."
      >
        <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
          <Link href="/admin/plans">
            <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
            Manage Plans
          </Link>
        </Button>
      </PageHeader>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Tenants"
          value={tenants.length}
          description="Organizations onboarded"
          icon={Building2}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
          trend={{ value: "+12% this month", isPositive: true }}
        />
        <StatCard
          title="Total Users"
          value={MOCK_USERS.length}
          description={`${regularUsers.length} team members`}
          icon={Users}
          iconColor="text-purple-600"
          bgColor="bg-purple-50"
          trend={{ value: "+8 new", isPositive: true }}
        />
        <StatCard
          title="Platform Projects"
          value={MOCK_PROJECTS.length}
          description="Across all organizations"
          icon={FolderGit2}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatCard
          title="Active Plans"
          value={MOCK_PLANS.filter((p) => p.isActive).length}
          description="Available for purchase"
          icon={CreditCard}
          iconColor="text-amber-600"
          bgColor="bg-amber-50"
        />
      </div>

      {/* Two Column Layout: Recent Tenants & Plans summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Registered Tenants & Users */}
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Recent Organizations & Users
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Latest signups and active accounts across the system
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild className="text-xs">
              <Link href="/admin/tenants-users">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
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
                  {MOCK_USERS.slice(0, 5).map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{user.name}</div>
                        <div className="text-[11px] text-slate-500">{user.email}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3.5">
                        <UserStatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
            {MOCK_PLANS.map((plan) => (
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
                <p className="text-[11px] text-slate-500">{plan.description}</p>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 pt-1 border-t border-slate-200/60">
                  <span>Max Users: <strong>{plan.features.maxUsers}</strong></span>
                  <span>•</span>
                  <span>Max Proj: <strong>{plan.features.maxProjects}</strong></span>
                </div>
              </div>
            ))}
            <Button variant="outline" size="sm" asChild className="w-full text-xs mt-2">
              <Link href="/admin/plans">Configure Plans & Limits</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
