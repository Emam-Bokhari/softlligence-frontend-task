import api from "@/lib/api-client";
import { ApiResponse, IUser, STATUS, SUBSCRIPTION_STATUS } from "@/types";

export interface GetUsersParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  role?: string;
  status?: string;
  sort?: string;
  fields?: string;
}

export interface CreateMemberPayload {
  name: string;
  email: string;
  password: string;
  gender?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  gender?: string;
}

export interface AssignSubscriptionPayload {
  subscriptionPlanId: string;
  subscriptionStatus: SUBSCRIPTION_STATUS;
}

export const userService = {
  // 2.1 Get My Profile
  getProfile: async () => {
    const res = await api.get<ApiResponse<IUser>>("/users/profile");
    return res.data;
  },

  // 2.2 Update My Profile
  updateProfile: async (payload: UpdateProfilePayload) => {
    const res = await api.patch<ApiResponse<IUser>>("/users/profile", payload);
    return res.data;
  },

  // 2.3 Delete My Profile
  deleteProfile: async (password?: string) => {
    const res = await api.delete<ApiResponse<any>>("/users/profile", {
      data: password ? { password } : undefined,
    });
    return res.data;
  },

  // 2.4 Get Users List (Super Admin sees all, Tenant sees own team)
  getUsers: async (params?: GetUsersParams) => {
    const res = await api.get<ApiResponse<IUser[]>>("/users", { params });
    return res.data;
  },

  // 2.5 Create Team Member (Tenant Only, checks maxUsers quota)
  createMember: async (payload: CreateMemberPayload) => {
    const res = await api.post<ApiResponse<IUser>>("/users/create-member", payload);
    return res.data;
  },

  // 2.6 Update User Status (Super Admin or Tenant)
  updateStatus: async (id: string, status: STATUS) => {
    const res = await api.patch<ApiResponse<IUser>>(`/users/status/${id}`, { status });
    return res.data;
  },

  // 2.7 Assign Subscription to Tenant (Super Admin Only)
  assignSubscription: async (id: string, payload: AssignSubscriptionPayload) => {
    const res = await api.patch<ApiResponse<IUser>>(`/users/${id}/subscription`, payload);
    return res.data;
  },

  // 2.8 Get User by ID
  getUserById: async (id: string) => {
    const res = await api.get<ApiResponse<IUser>>(`/users/${id}`);
    return res.data;
  },

  // 2.9 Update Team Member by ID
  updateUser: async (id: string, payload: Partial<CreateMemberPayload>) => {
    const res = await api.patch<ApiResponse<IUser>>(`/users/${id}`, payload);
    return res.data;
  },

  // 2.10 Delete User / Member by ID
  deleteUser: async (id: string) => {
    const res = await api.delete<ApiResponse<any>>(`/users/${id}`);
    return res.data;
  },
};
