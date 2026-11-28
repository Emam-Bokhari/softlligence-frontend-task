"use server";

import { cookies } from "next/headers";

const getAuthHeaders = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
  };
};

export const getAdminStats = async () => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/analytics/admin-stats`, {
      method: "GET",
      next: {
        tags: ["ANALYTICS"],
        revalidate: 30,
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
      message: (error as Error)?.message || "Failed to fetch admin stats",
    };
  }
};

export const getTenantStats = async () => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/analytics/tenant-stats`, {
      method: "GET",
      next: {
        tags: ["ANALYTICS"],
        revalidate: 30,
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
      message: (error as Error)?.message || "Failed to fetch tenant stats",
    };
  }
};

export const getUserStats = async () => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/analytics/user-stats`, {
      method: "GET",
      next: {
        tags: ["ANALYTICS"],
        revalidate: 30,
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
      message: (error as Error)?.message || "Failed to fetch user stats",
    };
  }
};

export const analyticsService = {
  getAdminStats,
  getTenantStats,
  getUserStats,
};
