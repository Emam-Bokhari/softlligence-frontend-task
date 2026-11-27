"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { MOCK_PROJECTS } from "@/lib/mock-data";
import { IProject, PROJECT_STATUS } from "@/types";
import { Search, Users } from "lucide-react";

export default function AdminProjectsPage() {
  const [projects] = useState<IProject[]>(MOCK_PROJECTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Projects (System-Wide)"
        description="View projects created across all tenant organizations and their current execution progress."
      />

      {/* Filters */}
      <Card className="border-slate-200">
        <CardContent className="p-4 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search all projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 text-xs w-40">
              <SelectValue placeholder="Status Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value={PROJECT_STATUS.PLANNING}>Planning</SelectItem>
              <SelectItem value={PROJECT_STATUS.IN_PROGRESS}>In Progress</SelectItem>
              <SelectItem value={PROJECT_STATUS.COMPLETED}>Completed</SelectItem>
              <SelectItem value={PROJECT_STATUS.ON_HOLD}>On Hold</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Projects List */}
      <div className="space-y-3">
        {filtered.map((proj) => {
          const tenant =
            typeof proj.tenantId === "object" ? proj.tenantId : { name: "Acme Corp" };
          return (
            <Card key={proj._id} className="border-slate-200 hover:border-slate-300 transition-colors">
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-bold text-sm text-slate-900">{proj.title}</h3>
                      <ProjectStatusBadge status={proj.status} />
                    </div>
                    <p className="text-xs text-slate-500">{proj.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                      <span>
                        Tenant: <strong className="text-slate-700">{tenant.name}</strong>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <Users className="w-3.5 h-3.5" />
                        {proj.assignedUsers.length} assigned member(s)
                      </span>
                    </div>
                  </div>

                  <div className="w-full md:w-56 space-y-1.5 shrink-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Progress</span>
                      <span className="font-bold text-slate-800">{proj.progress}%</span>
                    </div>
                    <Progress value={proj.progress} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
