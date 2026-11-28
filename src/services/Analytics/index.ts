import * as actions from "./actions";

export * from "./actions";

export const analyticsService = {
  getAdminStats: actions.getAdminStats,
  getTenantStats: actions.getTenantStats,
  getUserStats: actions.getUserStats,
};
