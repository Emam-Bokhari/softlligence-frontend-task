"use server";

import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { FieldValues } from "react-hook-form";
import { STATUS, SUBSCRIPTION_STATUS } from "@/types";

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

const getAuthHeaders = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
  };
};

export const getMe = async () => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/profile`, {
      method: "GET",
      cache: "no-store",
      next: {
        tags: ["USER"],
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
      message: (error as Error)?.message || "Failed to fetch profile",
    };
  }
};

export const getProfile = getMe;

export const updateProfile = async (payload: FieldValues | UpdateProfilePayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/profile`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to update profile",
    };
  }
};

export const deleteProfile = async (password?: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/profile`, {
      method: "DELETE",
      headers,
      body: JSON.stringify(password ? { password } : {}),
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to delete profile",
    };
  }
};

export const getAllUsers = async (params?: GetUsersParams) => {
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
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users${qs}`, {
      method: "GET",
      next: {
        tags: ["USER"],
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
      message: (error as Error)?.message || "Failed to fetch users",
    };
  }
};

export const getUsers = getAllUsers;

export const getUserById = async (id: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/${id}`, {
      method: "GET",
      cache: "no-store",
      next: {
        tags: ["USER"],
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
      message: (error as Error)?.message || "Failed to fetch user",
    };
  }
};

export const createMember = async (payload: FieldValues | CreateMemberPayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/create-member`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to create member",
    };
  }
};

export const updateUserStatusById = async (
  id: string,
  status: STATUS | string | Record<string, unknown>
) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/status/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(typeof status === "string" ? { status } : status),
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to update user status",
    };
  }
};

export const updateStatus = updateUserStatusById;

export const assignSubscription = async (id: string, payload: AssignSubscriptionPayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/${id}/subscription`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to assign subscription",
    };
  }
};

export const updateUserById = async (
  id: string,
  payload: Partial<CreateMemberPayload> | Record<string, unknown>
) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to update user",
    };
  }
};

export const updateUser = updateUserById;

export const deleteUserById = async (id: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/users/${id}`, {
      method: "DELETE",
      headers,
    });
    revalidateTag("USER");
    const data = await res.json();
    return data;
  } catch (error: unknown) {
    return {
      success: false,
      message: (error as Error)?.message || "Failed to delete user",
    };
  }
};

export const deleteUser = deleteUserById;

export const userService = {
  getProfile: getMe,
  getMe,
  updateProfile,
  deleteProfile,
  getUsers: getAllUsers,
  getAllUsers,
  createMember,
  updateStatus: updateUserStatusById,
  updateUserStatusById,
  assignSubscription,
  getUserById,
  updateUser: updateUserById,
  updateUserById,
  deleteUser: deleteUserById,
  deleteUserById,
};
