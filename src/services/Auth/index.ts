"use server";

import { jwtDecode } from "jwt-decode";
import { cookies } from "next/headers";
import { FieldValues } from "react-hook-form";
import { IUser } from "@/types";

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  role?: string;
  gender?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponseData {
  token: string;
  refreshToken: string;
  data: IUser;
}

export interface VerifyEmailPayload {
  email: string;
  oneTimeCode: number;
}

export interface ResetPasswordPayload {
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const getAuthHeaders = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` } : {}),
  };
};

export const registerUser = async (userData: FieldValues | SignupPayload) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...userData,
        role: userData.role || "tenant",
      }),
    });
    const result = await res.json();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to register user",
    };
  }
};

export const signupUser = registerUser;

export const loginUser = async (userData: FieldValues | LoginPayload) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const result = await res.json();

    const storeCookies = await cookies();
    if (result?.success) {
      const token = result?.data?.token || result?.data?.accessToken;
      if (token) {
        storeCookies.set("accessToken", token, {
          path: "/",
          httpOnly: false,
          sameSite: "lax",
        });
      }
      if (result?.data?.refreshToken) {
        storeCookies.set("refreshToken", result?.data?.refreshToken, {
          path: "/",
          httpOnly: false,
          sameSite: "lax",
        });
      }
    }

    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to login",
    };
  }
};

export const getCurrentUser = async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  let decodedData = null;

  if (accessToken) {
    try {
      decodedData = jwtDecode(accessToken);
      return decodedData;
    } catch {
      return null;
    }
  } else {
    return null;
  }
};

export const logoutFromCookie = async () => {
  const storeCookies = await cookies();
  storeCookies.delete("accessToken");
  storeCookies.delete("refreshToken");
};

export const verifyEmail = async (payload: FieldValues | VerifyEmailPayload) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/verify-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to verify email",
    };
  }
};

export const resendOtp = async (email: string) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/resend-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });
    const result = await res.json();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to resend OTP",
    };
  }
};

export const forgetPassword = async (email: string) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/forget-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });
    const result = await res.json();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to request password reset",
    };
  }
};

export const resetPassword = async (
  payload: FieldValues | ResetPasswordPayload,
  resetToken: string
) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        resettoken: resetToken,
      },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to reset password",
    };
  }
};

export const changePassword = async (payload: FieldValues | ChangePasswordPayload) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/change-password`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to change password",
    };
  }
};

export const deleteAccount = async (password: string) => {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/auth/delete-account`, {
      method: "DELETE",
      headers,
      body: JSON.stringify({ password }),
    });
    const result = await res.json();
    if (result?.success) {
      await logoutFromCookie();
    }
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to delete account",
    };
  }
};

export const authService = {
  signup: registerUser,
  registerUser,
  signupUser: registerUser,
  login: loginUser,
  loginUser,
  getCurrentUser,
  logoutFromCookie,
  verifyEmail,
  resendOtp,
  forgetPassword,
  resetPassword,
  changePassword,
  deleteAccount,
};
