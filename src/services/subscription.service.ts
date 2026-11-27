import api from "@/lib/api-client";
import {
  ApiResponse,
  ISubscriptionPlan,
  IPlanUsageMetrics,
  PLAN_DURATION,
} from "@/types";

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

export const subscriptionService = {
  // 3.1 Get All Subscription Plans
  getAllPlans: async (params?: GetPlansParams) => {
    const res = await api.get<ApiResponse<ISubscriptionPlan[]>>("/subscription-plans", {
      params,
    });
    return res.data;
  },

  // 3.2 Get Subscription Plan by ID
  getPlanById: async (id: string) => {
    const res = await api.get<ApiResponse<ISubscriptionPlan>>(`/subscription-plans/${id}`);
    return res.data;
  },

  // 3.3 Purchase Subscription Plan (Tenant Only)
  purchasePlan: async (planId: string) => {
    const res = await api.post<ApiResponse<any>>("/subscription-plans/purchase", {
      planId,
    });
    return res.data;
  },

  // 3.4 Get Current Plan & Usage Metrics (/my-plan)
  getMyPlan: async () => {
    const res = await api.get<ApiResponse<IPlanUsageMetrics>>("/subscription-plans/my-plan");
    return res.data;
  },

  // 3.5 Create Subscription Plan (Super Admin Only)
  createPlan: async (payload: CreatePlanPayload) => {
    const res = await api.post<ApiResponse<ISubscriptionPlan>>("/subscription-plans", payload);
    return res.data;
  },

  // 3.6 Update Subscription Plan (Super Admin Only)
  updatePlan: async (id: string, payload: Partial<CreatePlanPayload>) => {
    const res = await api.patch<ApiResponse<ISubscriptionPlan>>(
      `/subscription-plans/${id}`,
      payload
    );
    return res.data;
  },

  // 3.7 Toggle Feature in Plan (Super Admin Only)
  toggleFeature: async (id: string, payload: ToggleFeaturePayload) => {
    const res = await api.patch<ApiResponse<any>>(
      `/subscription-plans/${id}/toggle-feature`,
      payload
    );
    return res.data;
  },

  // 3.8 Delete Subscription Plan (Super Admin Only)
  deletePlan: async (id: string) => {
    const res = await api.delete<ApiResponse<any>>(`/subscription-plans/${id}`);
    return res.data;
  },
};
