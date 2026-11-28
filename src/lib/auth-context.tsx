"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { IUser } from "@/types";
import { clearAuthTokens, getAccessToken, setAuthTokens } from "./utils";
import { loginUser, logoutFromCookie } from "@/services/Auth";
import { getProfile } from "@/services/User";

interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<IUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<IUser | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Load active user session on app mount
  const refreshUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await getProfile();
      if (res && res.data) {
        setUser(res.data);
        localStorage.setItem("currentUser", JSON.stringify(res.data));
      }
    } catch {
      // Fallback to cached user if offline or network error
      const cached = localStorage.getItem("currentUser");
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<IUser> => {
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      if (!res?.success || !res?.data) {
        throw new Error(res?.message || "Invalid email or password");
      }

      const { token, refreshToken, data: userData } = res.data;

      setAuthTokens(token, refreshToken);
      setUser(userData);
      localStorage.setItem("currentUser", JSON.stringify(userData));

      return userData;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await logoutFromCookie();
    } catch {
      // ignore
    }
    clearAuthTokens();
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
