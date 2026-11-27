import api from "@/lib/api-client";
import { ApiResponse, IProject, IProjectActivity, PROJECT_STATUS } from "@/types";

export interface GetProjectsParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: string;
  tenantId?: string;
  sort?: string;
  fields?: string;
}

export interface CreateProjectPayload {
  title: string;
  description?: string;
  assignedUsers?: string[];
  status?: PROJECT_STATUS;
  progress?: number;
}

export interface UpdateProjectPayload {
  title?: string;
  description?: string;
  assignedUsers?: string[];
  status?: PROJECT_STATUS;
}

export interface UpdateProgressPayload {
  progress: number;
  status?: PROJECT_STATUS;
}

export const projectService = {
  // 4.1 Create Project (Tenant Only, checks maxProjects quota)
  createProject: async (payload: CreateProjectPayload) => {
    const res = await api.post<ApiResponse<IProject>>("/projects", payload);
    return res.data;
  },

  // 4.2 Get All Projects (SuperAdmin: all; Tenant: own org; User: assigned only)
  getProjects: async (params?: GetProjectsParams) => {
    const res = await api.get<ApiResponse<IProject[]>>("/projects", { params });
    return res.data;
  },

  // 4.3 Get Project by ID
  getProjectById: async (id: string) => {
    const res = await api.get<ApiResponse<IProject>>(`/projects/${id}`);
    return res.data;
  },

  // 4.4 Update Project Details (Tenant Only)
  updateProject: async (id: string, payload: UpdateProjectPayload) => {
    const res = await api.patch<ApiResponse<IProject>>(`/projects/${id}`, payload);
    return res.data;
  },

  // 4.5 Update Project Progress (Tenant or Assigned User, checks canUpdateProgress)
  updateProgress: async (id: string, payload: UpdateProgressPayload) => {
    const res = await api.patch<ApiResponse<IProject>>(`/projects/${id}/progress`, payload);
    return res.data;
  },

  // 4.6 Delete Project (Tenant Only)
  deleteProject: async (id: string) => {
    const res = await api.delete<ApiResponse<any>>(`/projects/${id}`);
    return res.data;
  },

  // 4.7 Get Project Activities / History Timeline
  getProjectActivities: async (projectId: string) => {
    const res = await api.get<ApiResponse<IProjectActivity[]>>(
      `/projects/${projectId}/activities`
    );
    return res.data;
  },
};
