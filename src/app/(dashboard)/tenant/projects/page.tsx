"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { MOCK_PROJECTS, MOCK_USERS, MOCK_TENANT_METRICS } from "@/lib/mock-data";
import { IProject, PROJECT_STATUS } from "@/types";
import { Plus, Search, Edit, Trash2, Sliders, Users } from "lucide-react";
import { toast } from "sonner";

export default function TenantProjectsPage() {
  const [projects, setProjects] = useState<IProject[]>(
    MOCK_PROJECTS.filter((p) => {
      const tId = typeof p.tenantId === "object" ? p.tenantId._id : p.tenantId;
      return tId === "u-tenant-1";
    })
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Create / Edit Modal State
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<IProject | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<PROJECT_STATUS>(PROJECT_STATUS.PLANNING);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Progress Update Modal State (PATCH /projects/:id/progress)
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [progressProject, setProgressProject] = useState<IProject | null>(null);
  const [progressValue, setProgressValue] = useState(0);

  const orgMembers = MOCK_USERS.filter((u) => u.tenantId === "u-tenant-1");
  const metrics = MOCK_TENANT_METRICS;

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus(PROJECT_STATUS.PLANNING);
    setSelectedUsers([]);
    setEditingProject(null);
  };

  const handleOpenCreate = () => {
    // Plan quota check: maxProjects
    if (projects.length >= metrics.plan!.features.maxProjects) {
      toast.error(
        `Project limit reached! Your plan allows a maximum of ${metrics.plan?.features.maxProjects} projects. Please upgrade your plan.`
      );
      return;
    }
    resetForm();
    setProjectModalOpen(true);
  };

  const handleOpenEdit = (proj: IProject) => {
    setEditingProject(proj);
    setTitle(proj.title);
    setDescription(proj.description || "");
    setStatus(proj.status);
    setSelectedUsers(
      proj.assignedUsers.map((u) => (typeof u === "object" ? u._id : u))
    );
    setProjectModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error("Project title is required");
      return;
    }

    const assignedObjects = orgMembers.filter((m) => selectedUsers.includes(m._id));

    if (editingProject) {
      setProjects((prev) =>
        prev.map((p) =>
          p._id === editingProject._id
            ? {
                ...p,
                title,
                description,
                status,
                assignedUsers: assignedObjects,
              }
            : p
        )
      );
      toast.success("Project updated successfully");
    } else {
      const newProj: IProject = {
        _id: `proj-${Date.now()}`,
        title,
        description,
        status,
        progress: 0,
        tenantId: { _id: "u-tenant-1", name: "Acme Corp", email: "jane@acmeworks.io" },
        assignedUsers: assignedObjects,
        createdAt: new Date().toISOString(),
      };
      setProjects((prev) => [newProj, ...prev]);
      toast.success("Project created successfully");
    }

    setProjectModalOpen(false);
    resetForm();
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p._id !== id));
    toast.success("Project deleted successfully");
  };

  // Open Progress Dialog
  const handleOpenProgress = (proj: IProject) => {
    if (!metrics.plan?.features.canUpdateProgress) {
      toast.error(
        "Your subscription plan does not allow progress updates. Please upgrade your plan!"
      );
      return;
    }
    setProgressProject(proj);
    setProgressValue(proj.progress);
    setProgressModalOpen(true);
  };

  // Save Progress (PATCH /projects/:id/progress) with auto-status transition
  const handleSaveProgress = () => {
    if (!progressProject) return;

    let newStatus = progressProject.status;
    if (progressValue === 100) {
      newStatus = PROJECT_STATUS.COMPLETED;
    } else if (progressValue > 0 && progressProject.status === PROJECT_STATUS.PLANNING) {
      newStatus = PROJECT_STATUS.IN_PROGRESS;
    }

    setProjects((prev) =>
      prev.map((p) =>
        p._id === progressProject._id
          ? { ...p, progress: progressValue, status: newStatus }
          : p
      )
    );

    toast.success(
      `Progress updated to ${progressValue}%! Status automatically transitioned to ${newStatus}.`
    );
    setProgressModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Management"
        description="Organize corporate initiatives, assign team members, and track milestone progression."
      >
        <Button
          onClick={handleOpenCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Create Project
        </Button>
      </PageHeader>

      {/* Filter and Quota Info */}
      <Card className="border-slate-200">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search projects by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 text-xs w-36">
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
          </div>

          <div className="text-xs text-slate-500 font-medium shrink-0">
            Using <span className="font-bold text-slate-800">{projects.length}</span> of{" "}
            <span className="font-bold text-slate-800">{metrics.plan?.features.maxProjects}</span>{" "}
            allowed projects
          </div>
        </CardContent>
      </Card>

      {/* Projects List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((proj) => (
          <Card key={proj._id} className="border-slate-200 flex flex-col justify-between hover:shadow-xs transition-shadow">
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

              {/* Progress Bar & Slider trigger */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Completion</span>
                  <span className="font-bold text-slate-800">{proj.progress}%</span>
                </div>
                <Progress value={proj.progress} className="h-2" />
              </div>

              {/* Assigned Members */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>{proj.assignedUsers.length} assigned member(s)</span>
                </div>
                <div className="flex -space-x-1.5">
                  {proj.assignedUsers.slice(0, 3).map((u, i) => {
                    const name = typeof u === "object" ? u.name : "Member";
                    return (
                      <div
                        key={i}
                        title={name}
                        className="w-6 h-6 rounded-full bg-indigo-100 border-2 border-white text-indigo-700 font-bold text-[10px] flex items-center justify-center"
                      >
                        {name.charAt(0)}
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>

            {/* Bottom Actions */}
            <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenProgress(proj)}
                className="h-7 text-xs text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 border-indigo-200"
              >
                <Sliders className="w-3.5 h-3.5 mr-1" /> Update Progress
              </Button>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(proj)}
                  className="h-7 px-2 text-xs text-slate-600 hover:text-slate-900"
                >
                  <Edit className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteProject(proj._id)}
                  className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create / Edit Project Dialog */}
      <Dialog open={projectModalOpen} onOpenChange={setProjectModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProject ? "Edit Project" : "Create New Project"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Fill in project details and assign available members from your organization.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProject} className="space-y-3.5 py-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Project Title</Label>
              <Input
                placeholder="e.g. Mobile App Redesign"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Description</Label>
              <Textarea
                placeholder="Describe scope, requirements, or deliverables..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="text-xs min-h-[70px]"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Status</Label>
              <Select
                value={status}
                onValueChange={(val) => setStatus(val as PROJECT_STATUS)}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={PROJECT_STATUS.PLANNING}>Planning</SelectItem>
                  <SelectItem value={PROJECT_STATUS.IN_PROGRESS}>In Progress</SelectItem>
                  <SelectItem value={PROJECT_STATUS.COMPLETED}>Completed</SelectItem>
                  <SelectItem value={PROJECT_STATUS.ON_HOLD}>On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Assign Team Members</Label>
              <div className="space-y-1.5 max-h-36 overflow-y-auto p-2 rounded-lg border border-slate-200">
                {orgMembers.map((member) => {
                  const isChecked = selectedUsers.includes(member._id);
                  return (
                    <label
                      key={member._id}
                      className="flex items-center gap-2 p-1 text-xs hover:bg-slate-50 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setSelectedUsers(selectedUsers.filter((id) => id !== member._id));
                          } else {
                            setSelectedUsers([...selectedUsers, member._id]);
                          }
                        }}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                      />
                      <span className="font-medium text-slate-800">{member.name}</span>
                      <span className="text-[11px] text-slate-400">({member.email})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setProjectModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {editingProject ? "Update Project" : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Progress Slider Modal (PATCH /projects/:id/progress) */}
      <Dialog open={progressModalOpen} onOpenChange={setProgressModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Project Progress</DialogTitle>
            <DialogDescription className="text-xs">
              Adjust progress for{" "}
              <span className="font-semibold text-slate-800">{progressProject?.title}</span>.
              Reaching 100% will automatically transition status to Completed.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            <div className="text-center">
              <span className="text-4xl font-extrabold text-indigo-600">{progressValue}%</span>
              <p className="text-xs text-slate-400 mt-1">Current milestone accomplishment</p>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="100"
                value={progressValue}
                onChange={(e) => setProgressValue(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                <span>0% (Planning)</span>
                <span>50% (In Progress)</span>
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
              onClick={handleSaveProgress}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Save Progress
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
