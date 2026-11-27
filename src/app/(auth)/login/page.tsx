"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ArrowRight, Lock, Mail, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getErrorMessage } from "@/lib/api-client";
import { USER_ROLES } from "@/types";


export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);

      if (user.role === USER_ROLES.SUPER_ADMIN || user.role === USER_ROLES.ADMIN) {
        router.push("/admin");
      } else if (user.role === USER_ROLES.TENANT) {
        router.push("/tenant");
      } else {
        router.push("/user");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoRole = (roleKey: "admin" | "tenant-1" | "tenant-2" | "user") => {
    if (roleKey === "admin") {
      setEmail("admin@gmail.com");
      setPassword("Admin@123");
      toast.info("Filled Super Admin credentials");
    } else if (roleKey === "tenant-1") {
      setEmail("moshfiqurrahman16@gmail.com");
      setPassword("hello@123");
      toast.info("Filled Tenant 1 credentials");
    } else if (roleKey === "tenant-2") {
      setEmail("moshfiqurrahman37@gmail.com");
      setPassword("Password123!");
      toast.info("Filled Tenant 2 credentials");
    } else {
      setEmail("studentemam@gmail.com");
      setPassword("team@123");
      toast.info("Filled Team Member credentials");
    }
  };

  return (
    <Card className="border-slate-200/90 shadow-sm bg-white">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
          Sign In
        </CardTitle>
        <CardDescription className="text-sm text-slate-500">
          Enter your credentials to access your dashboard
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {/* Quick Role Fillers (Updated with 2 Tenants) */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                Quick Demo Fill:
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => fillDemoRole("admin")}
                className="px-2 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-purple-50 text-purple-700 border border-slate-200 shadow-2xs transition-colors truncate"
                title="admin@gmail.com"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemoRole("tenant-1")}
                className="px-2 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 shadow-2xs transition-colors truncate"
                title="moshfiqurrahman16@gmail.com"
              >
                Tenant 1
              </button>
              <button
                type="button"
                onClick={() => fillDemoRole("tenant-2")}
                className="px-2 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 border border-slate-200 shadow-2xs transition-colors truncate"
                title="moshfiqurrahman37@gmail.com"
              >
                Tenant 2
              </button>
              <button
                type="button"
                onClick={() => fillDemoRole("user")}
                className="px-2 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200 shadow-2xs transition-colors truncate"
                title="studentemam@gmail.com"
              >
                Member
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="email"
                type="email"
                placeholder="admin@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9 text-sm"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
                Password
              </Label>
              <Link
                href="/forget-password"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-500 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9 text-sm"
                required
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <Checkbox id="remember" />
            <Label
              htmlFor="remember"
              className="text-xs font-medium text-slate-600 cursor-pointer"
            >
              Remember this device
            </Label>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 pt-2">
          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...
              </>
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4 ml-1.5" />
              </>
            )}
          </Button>

          <div className="text-center text-xs text-slate-600">
            Don&apos;t have an organization account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline"
            >
              Register Tenant
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
