"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { projectService } from "@/services/project.service";
import { subscriptionService } from "@/services/subscription.service";
import { IProject, IPlanUsageMetrics, PROJECT_STATUS } from "@/types";
import { Search, Sliders, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";

export default function UserProjectsPage() {
  const [projects, setProjects] = useState<IProject[]>([]);
  const [metrics, setMetrics] = useState<IPlanUsageMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Progress Dialog State (PATCH /projects/:id/progress)
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<IProject | null>(null);
  const [progressVal, setProgressVal] = useState(0);
  const [submittingProgress, setSubmittingProgress] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (search) params.searchTerm = search;
      if (statusFilter !== "all") params.status = statusFilter;

      const [projRes, planRes] = await Promise.all([
        projectService.getProjects(params).catch(() => ({ data: [] })),
        subscriptionService.getMyPlan().catch(() => ({ data: null })),
      ]);

      setProjects(projRes.data || []);
      setMetrics(planRes.data);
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

  const handleOpenProgress = (proj: IProject) => {
    if (metrics?.plan && !metrics.plan.features?.canUpdateProgress) {
      toast.error(
        "Your organization's subscription plan does not allow progress updates. Please contact your tenant manager."
      );
      return;
    }
    setSelectedProject(proj);
    setProgressVal(proj.progress);
    setProgressModalOpen(true);
  };

  const handleSaveProgress = async () => {
    if (!selectedProject) return;

    setSubmittingProgress(true);
    try {
      const res = await projectService.updateProgress(selectedProject._id, {
        progress: progressVal,
      });

      toast.success(
        res.message || `Progress updated to ${progressVal}%!`
      );
      setProgressModalOpen(false);
      fetchProjects();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmittingProgress(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Assigned Projects"
        description="View project scopes, track tasks assigned to you, and report your progress."
      />

      {/* Filter */}
      <Card className="border-slate-200">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search your assigned projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 text-xs w-40">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value={PROJECT_STATUS.PLANNING}>Planning</SelectItem>
              <SelectItem value={PROJECT_STATUS.IN_PROGRESS}>In Progress</SelectItem>
              <SelectItem value={PROJECT_STATUS.COMPLETED}>Completed</SelectItem>
              <SelectItem value={PROJECT_STATUS.ON_HOLD}>On Hold</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Project Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span>Loading your assigned projects...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-sm">
          No assigned projects found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <Card key={proj._id} className="border-slate-200 flex flex-col justify-between">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="font-bold text-base text-slate-900">{proj.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {proj.description || "No project description provided."}
                    </p>
                  </div>
                  <ProjectStatusBadge status={proj.status} />
                </div>

                {/* Progress */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Task Completion</span>
                    <span className="font-bold text-slate-800">{proj.progress}%</span>
                  </div>
                  <Progress value={proj.progress} className="h-2" />
                </div>
              </CardContent>

              <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {proj.createdAt ? `Created ${new Date(proj.createdAt).toLocaleDateString()}` : "Active"}
                </span>
                <Button
                  size="sm"
                  onClick={() => handleOpenProgress(proj)}
                  className="h-7 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Sliders className="w-3.5 h-3.5 mr-1.5" />
                  Update Progress
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Progress Slider Modal (PATCH /projects/:id/progress) */}
      <Dialog open={progressModalOpen} onOpenChange={setProgressModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Progress</DialogTitle>
            <DialogDescription className="text-xs">
              Slide to report your current progress on{" "}
              <span className="font-semibold text-slate-800">{selectedProject?.title}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            <div className="text-center">
              <span className="text-4xl font-extrabold text-indigo-600">{progressVal}%</span>
              <p className="text-xs text-slate-400 mt-1">
                {progressVal === 100
                  ? "Marking as 100% will automatically transition status to Completed"
                  : progressVal > 0
                  ? "Status will be set to In Progress"
                  : "Status remains in Planning"}
              </p>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="100"
                value={progressVal}
                onChange={(e) => setProgressVal(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                <span>0% (Planning)</span>
                <span>50%</span>
                <span>100% (Completed)</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setProgressModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={submittingProgress}
              onClick={handleSaveProgress}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {submittingProgress ? "Submitting..." : "Submit Progress"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
