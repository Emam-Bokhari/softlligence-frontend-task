"use server";

import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { FieldValues } from "react-hook-form";
import { PLAN_DURATION } from "@/types";

export interface GetPlansParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  duration?: PLAN_DURATION;
  isActive?: boolean;
  sort?: string;
}

export interface CreatePlanPayload {
  name: string;
  description: string;
  price: number;
  duration: PLAN_DURATION;
  features: {
    maxUsers: number;
    maxProjects: number;
    canUpdateProgress: boolean;
  };
  isActive?: boolean;
}

export interface ToggleFeaturePayload {
  featureKey: "canUpdateProgress" | "isActive" | "maxUsers" | "maxProjects";
  value: any;
}

const getAuthHeaders = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
  };
};

export const getAllPlans = async (params?: GetPlansParams) => {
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
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans${qs}`, {
      method: "GET",
      next: {
        tags: ["SUBSCRIPTION"],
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
      message: (error as Error)?.message || "Failed to fetch subscription plans",
    };
  }
};

export const getAllSubscriptionPlans = getAllPlans;

export const getPlanById = async (id: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans/${id}`, {
      method: "GET",
      cache: "no-store",
      next: {
        tags: ["SUBSCRIPTION"],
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
      message: (error as Error)?.message || "Failed to fetch plan",
    };
  }
};

export const purchasePlan = async (planId: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans/purchase`, {
      method: "POST",
      headers,
      body: JSON.stringify({ planId }),
    });
    revalidateTag("SUBSCRIPTION");
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to purchase plan",
    };
  }
};

export const getMyPlan = async () => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans/my-plan`, {
      method: "GET",
      cache: "no-store",
      next: {
        tags: ["SUBSCRIPTION"],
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
      message: (error as Error)?.message || "Failed to fetch my plan",
    };
  }
};

export const createPlan = async (payload: FieldValues | CreatePlanPayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("SUBSCRIPTION");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to create plan",
    };
  }
};

export const updatePlan = async (
  id: string,
  payload: Partial<CreatePlanPayload> | Record<string, unknown>
) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("SUBSCRIPTION");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to update plan",
    };
  }
};

export const toggleFeature = async (id: string, payload: ToggleFeaturePayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans/${id}/toggle-feature`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("SUBSCRIPTION");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to toggle plan feature",
    };
  }
};

export const deletePlan = async (id: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/subscription-plans/${id}`, {
      method: "DELETE",
      headers,
    });
    revalidateTag("SUBSCRIPTION");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to delete plan",
    };
  }
};

export const subscriptionService = {
  getAllPlans,
  getAllSubscriptionPlans,
  getPlanById,
  purchasePlan,
  getMyPlan,
  createPlan,
  updatePlan,
  toggleFeature,
  deletePlan,
};
