import api from "@/lib/api-client";
import { ApiResponse, IAdminStats, ITenantStats, IUserStats } from "@/types";

export const analyticsService = {
  // 1. Super Admin Analytics
  getAdminStats: async () => {
    const res = await api.get<ApiResponse<IAdminStats>>("/analytics/admin-stats");
    return res.data;
  },

  // 2. Tenant Analytics
  getTenantStats: async () => {
    const res = await api.get<ApiResponse<ITenantStats>>("/analytics/tenant-stats");
    return res.data;
  },

  // 3. Team Member (User) Analytics
  getUserStats: async () => {
    const res = await api.get<ApiResponse<IUserStats>>("/analytics/user-stats");
    return res.data;
  },
};
