"use server";

import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { FieldValues } from "react-hook-form";
import { PROJECT_STATUS } from "@/types";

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

const getAuthHeaders = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
  };
};

export const getAllProjects = async (params?: GetProjectsParams) => {
  try {
    const headers = await getAuthHeaders();
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          queryParams.append(key, String(val));
        }
      });
    }
    const qs = queryParams.toString() ? `?${queryParams.toString()}` : "";
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/projects${qs}`, {
      method: "GET",
      next: {
        tags: ["PROJECT"],
        revalidate: 30,
      },
      headers,
    });
    if (!res.ok) {
      return { success: false, data: [] };
    }
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      data: [],
      message: (error as Error)?.message || "Failed to fetch projects",
    };
  }
};

export const getProjects = getAllProjects;

export const getProjectById = async (id: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/projects/${id}`, {
      method: "GET",
      cache: "no-store",
      next: {
        tags: ["PROJECT"],
      },
      headers,
    });
    if (!res.ok) {
      return { success: false, data: null };
    }
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      data: null,
      message: (error as Error)?.message || "Failed to fetch project",
    };
  }
};

export const createProject = async (payload: FieldValues | CreateProjectPayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/projects`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("PROJECT");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to create project",
    };
  }
};

export const addProject = createProject;

export const updateProjectById = async (
  id: string,
  payload: FieldValues | UpdateProjectPayload
) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/projects/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("PROJECT");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to update project",
    };
  }
};

export const updateProject = updateProjectById;

export const updateProgress = async (
  id: string,
  payload: FieldValues | UpdateProgressPayload
) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/projects/${id}/progress`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("PROJECT");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to update project progress",
    };
  }
};

export const deleteProjectById = async (id: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/projects/${id}`, {
      method: "DELETE",
      headers,
    });
    revalidateTag("PROJECT");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to delete project",
    };
  }
};

export const deleteProject = deleteProjectById;

export const getProjectActivities = async (projectId: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/projects/${projectId}/activities`,
      {
        method: "GET",
        cache: "no-store",
        next: {
          tags: ["PROJECT"],
        },
        headers,
      }
    );
    if (!res.ok) {
      return { success: false, data: [] };
    }
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      data: [],
      message: (error as Error)?.message || "Failed to fetch project activities",
    };
  }
};

export const projectService = {
  createProject,
  addProject: createProject,
  getProjects: getAllProjects,
  getAllProjects,
  getProjectById,
  updateProject: updateProjectById,
  updateProjectById,
  updateProgress,
  deleteProject: deleteProjectById,
  deleteProjectById,
  getProjectActivities,
};
