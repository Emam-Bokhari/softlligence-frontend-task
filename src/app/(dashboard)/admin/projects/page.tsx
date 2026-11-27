"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { projectService } from "@/services/project.service";
import { IProject, PROJECT_STATUS } from "@/types";
import { Search, Users, Loader2, Eye } from "lucide-react";
import { ProjectDetailsDialog } from "@/components/shared/project-details-dialog";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<IProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Project Details Dialog state (GET /projects/:id)
  const [detailsProjectId, setDetailsProjectId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (search) params.searchTerm = search;
      if (statusFilter !== "all") params.status = statusFilter;

      const res = await projectService.getProjects(params);
      setProjects(res.data || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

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
      {loading ? (
        <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span>Loading projects...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-sm">
          No projects found across the platform.
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((proj) => {
            const tenant =
              typeof proj.tenantId === "object" ? proj.tenantId : { name: "Tenant Org" };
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
                          Tenant: <strong className="text-slate-700">{tenant?.name || "Acme"}</strong>
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Users className="w-3.5 h-3.5" />
                          {proj.assignedUsers?.length || 0} assigned member(s)
                        </span>
                      </div>
                    </div>

                    <div className="w-full md:w-56 space-y-2 shrink-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Progress</span>
                        <span className="font-bold text-slate-800">{proj.progress}%</span>
                      </div>
                      <Progress value={proj.progress} className="h-2" />
                      <div className="pt-1 flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDetailsProjectId(proj._id);
                            setDetailsOpen(true);
                          }}
                          className="h-7 text-xs text-slate-700 hover:text-indigo-600 hover:border-indigo-200"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      {/* Project Details Modal (GET /projects/:id) */}
      <ProjectDetailsDialog
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        projectId={detailsProjectId}
      />
    </div>
  );
}
