"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { projectService } from "@/services/project.service";
import { IProject, IProjectActivity } from "@/types";
import {
  Loader2,
  FolderKanban,
  Users,
  Building2,
  Calendar,
  Clock,
  History,
  TrendingUp,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProjectDetailsDialogProps {
  projectId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectDetailsDialog({ projectId, isOpen, onClose }: ProjectDetailsDialogProps) {
  const [project, setProject] = useState<IProject | null>(null);
  const [activities, setActivities] = useState<IProjectActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "history">("overview");

  useEffect(() => {
    if (!isOpen || !projectId) {
      setProject(null);
      setActivities([]);
      setError(null);
      setActiveTab("overview");
      return;
    }

    let isMounted = true;
    const fetchProjectData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [projRes, actRes] = await Promise.all([
          projectService.getProjectById(projectId),
          projectService.getProjectActivities(projectId).catch(() => ({ data: [] })),
        ]);

        if (isMounted) {
          setProject(projRes.data);
          setActivities(actRes.data || []);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.response?.data?.message || err?.message || "Failed to load project details");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProjectData();

    return () => {
      isMounted = false;
    };
  }, [isOpen, projectId]);

  const tenant = project?.tenantId && typeof project.tenantId === "object"
    ? project.tenantId
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg md:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-indigo-600" />
              Project Details
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500">
            Comprehensive overview of project progress, assigned members, and timeline.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
            <span className="text-xs font-medium">Fetching project details from API...</span>
          </div>
        ) : error ? (
          <div className="p-4 my-2 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg text-center">
            {error}
          </div>
        ) : project ? (
          <div className="space-y-4 pt-1">
            {/* Header info */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-bold text-base text-slate-900 leading-snug">{project.title}</h3>
                <ProjectStatusBadge status={project.status} />
              </div>

              {project.description && (
                <div className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-100 flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{project.description}</p>
                </div>
              )}

              {/* Progress Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Completion Progress
                  </span>
                  <span className="font-bold text-indigo-700">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-2 bg-slate-200" />
              </div>
            </div>

            {/* Tabs for Overview vs Activity History */}
            <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`pb-2.5 transition-colors border-b-2 flex items-center gap-1.5 ${
                  activeTab === "overview"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Users className="w-3.5 h-3.5" /> Overview & Team ({project.assignedUsers?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`pb-2.5 transition-colors border-b-2 flex items-center gap-1.5 ${
                  activeTab === "history"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <History className="w-3.5 h-3.5" /> Activity History ({activities.length})
              </button>
            </div>

            {activeTab === "overview" ? (
              <div className="space-y-3.5">
                {/* Assigned Users list */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-800 block">Assigned Team Members</span>
                  {project.assignedUsers && project.assignedUsers.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {project.assignedUsers.map((u, idx) => {
                        const isObj = typeof u === "object";
                        const name = isObj ? u.name : "Member";
                        const email = isObj ? u.email : u;
                        return (
                          <div
                            key={isObj ? u._id : idx}
                            className="p-2.5 rounded-lg border border-slate-100 bg-white flex items-center gap-2.5"
                          >
                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-900 truncate">{name}</p>
                              <p className="text-[11px] text-slate-500 truncate">{email}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-400">
                      No members assigned to this project yet.
                    </div>
                  )}
                </div>

                {/* Metadata cards */}
                <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 space-y-1">
                    <span className="text-slate-400 font-medium block">Organization / Tenant</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {tenant?.name || "Tenant Organization"}
                    </span>
                    {tenant?.email && (
                      <span className="text-[11px] text-slate-500 block truncate">{tenant.email}</span>
                    )}
                  </div>

                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 space-y-1">
                    <span className="text-slate-400 font-medium block">Timeline</span>
                    <div className="space-y-0.5 text-[11px] text-slate-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Created: {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : "N/A"}
                      </div>
                      {project.updatedAt && (
                        <div className="flex items-center gap-1 text-slate-400">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Updated: {new Date(project.updatedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Activity Timeline tab */
              <div className="space-y-3">
                {activities.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No activity logs recorded for this project yet.
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {activities.map((act) => (
                      <div key={act._id} className="relative text-xs">
                        <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-indigo-100 border-2 border-indigo-600 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-1">
                          <div className="flex items-center justify-between text-slate-500 text-[11px]">
                            <span className="font-semibold text-slate-800">
                              {act.user?.name || "System"}
                            </span>
                            <span>{new Date(act.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-700 font-medium">{act.action}</p>
                          {(act.previousProgress !== undefined || act.newProgress !== undefined) && (
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-0.5">
                              <span>Progress:</span>
                              <Badge variant="outline" className="text-[10px] py-0 px-1 bg-white">
                                {act.previousProgress ?? 0}%
                              </Badge>
                              <span>&rarr;</span>
                              <Badge variant="outline" className="text-[10px] py-0 px-1 bg-indigo-50 text-indigo-700 border-indigo-200 font-bold">
                                {act.newProgress ?? 0}%
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
