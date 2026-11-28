import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Helper to access token safely in browser
export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
};

export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refreshToken");
};

export const setAuthTokens = (accessToken: string, refreshToken?: string) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("accessToken", accessToken);
  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
  }
};

export const clearAuthTokens = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("currentUser");
};

// Standardized error message extraction
export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null) {
    const errObj = error as Record<string, any>;
    if (errObj.response?.data?.message) {
      return String(errObj.response.data.message);
    }
    if (
      Array.isArray(errObj.response?.data?.errorMessages) &&
      errObj.response.data.errorMessages.length > 0
    ) {
      return errObj.response.data.errorMessages
        .map((e: { message: string }) => e.message)
        .join(", ");
    }
    if (Array.isArray(errObj.errorMessages) && errObj.errorMessages.length > 0) {
      return errObj.errorMessages
        .map((e: { message: string }) => e.message)
        .join(", ");
    }
    if (errObj.message) {
      return String(errObj.message);
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unexpected error occurred. Please try again.";
};
