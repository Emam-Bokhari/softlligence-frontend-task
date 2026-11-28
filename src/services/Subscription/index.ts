import * as actions from "./actions";

export * from "./actions";

export const subscriptionService = {
  getAllPlans: actions.getAllPlans,
  getAllSubscriptionPlans: actions.getAllSubscriptionPlans,
  getPlanById: actions.getPlanById,
  purchasePlan: actions.purchasePlan,
  getMyPlan: actions.getMyPlan,
  createPlan: actions.createPlan,
  updatePlan: actions.updatePlan,
  toggleFeature: actions.toggleFeature,
  deletePlan: actions.deletePlan,
};
