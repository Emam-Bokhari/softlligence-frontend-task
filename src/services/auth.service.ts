import api from "@/lib/api-client";
import { ApiResponse, IUser } from "@/types";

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

export const authService = {
  // 1.1 Sign Up
  signup: async (payload: SignupPayload) => {
    const res = await api.post<ApiResponse<any>>("/auth/signup", {
      ...payload,
      role: payload.role || "tenant",
    });
    return res.data;
  },

  // 1.2 User Login
  login: async (payload: LoginPayload) => {
    const res = await api.post<ApiResponse<LoginResponseData>>("/auth/login", payload);
    return res.data;
  },

  // 1.3 Verify Email OTP (Signup or Forgot Password)
  verifyEmail: async (payload: VerifyEmailPayload) => {
    const res = await api.post<ApiResponse<any>>("/auth/verify-email", payload);
    return res.data;
  },

  // 1.4 Resend Verification OTP
  resendOtp: async (email: string) => {
    const res = await api.post<ApiResponse<any>>("/auth/resend-otp", { email });
    return res.data;
  },

  // 1.5 Forgot Password (Request OTP)
  forgetPassword: async (email: string) => {
    const res = await api.post<ApiResponse<any>>("/auth/forget-password", { email });
    return res.data;
  },

  // 1.6 Reset Password (with resettoken header)
  resetPassword: async (payload: ResetPasswordPayload, resetToken: string) => {
    const res = await api.post<ApiResponse<any>>("/auth/reset-password", payload, {
      headers: {
        resettoken: resetToken,
      },
    });
    return res.data;
  },

  // 1.7 Change Password (for logged in users)
  changePassword: async (payload: ChangePasswordPayload) => {
    const res = await api.post<ApiResponse<any>>("/auth/change-password", payload);
    return res.data;
  },

  // 1.8 Delete My Account
  deleteAccount: async (password: string) => {
    const res = await api.delete<ApiResponse<any>>("/auth/delete-account", {
      data: { password },
    });
    return res.data;
  },
};
