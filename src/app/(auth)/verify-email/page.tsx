"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { KeyRound, RefreshCw, ArrowRight, Loader2 } from "lucide-react";
import { authService } from "@/services/auth.service";
import { getErrorMessage, setAuthTokens } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";
  const forReset = searchParams.get("type") === "reset";
  const { setUser } = useAuth();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleResend = async () => {
    if (!emailParam) {
      toast.error("Email address missing");
      return;
    }
    setResending(true);
    try {
      await authService.resendOtp(emailParam);
      setTimer(60);
      toast.success("A new 6-digit OTP code has been sent to your email!");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      toast.error("Please enter the complete 6-digit verification code");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.verifyEmail({
        email: emailParam,
        oneTimeCode: Number(code),
      });

      if (forReset) {
        // Backend returns crypto reset token string in res.data
        const resetTokenString = res.data;
        toast.success("OTP verified! Redirecting to reset password.");
        router.push(
          `/reset-password?token=${encodeURIComponent(resetTokenString)}`
        );
      } else {
        // Signup verification returns token, refreshToken, user
        const { token, refreshToken, user } = res.data || {};
        if (token) {
          setAuthTokens(token, refreshToken);
        }
        if (user) {
          setUser(user);
          localStorage.setItem("currentUser", JSON.stringify(user));
        }
        toast.success("Email verified successfully! Welcome to your Tenant dashboard.");
        router.push("/tenant");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-slate-200/90 shadow-sm bg-white">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1">
          <KeyRound className="w-6 h-6" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
          Verify Email OTP
        </CardTitle>
        <CardDescription className="text-sm text-slate-500">
          We sent a 6-digit verification code to:
          <span className="block font-semibold text-slate-800 mt-0.5">
            {emailParam || "your email"}
          </span>
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleVerify}>
        <CardContent className="space-y-5">
          <div className="flex justify-center gap-2 sm:gap-2.5">
            {otp.map((digit, idx) => (
              <Input
                key={idx}
                id={`otp-input-${idx}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-11 h-12 text-center text-lg font-bold border-slate-300 focus:border-indigo-600 focus:ring-indigo-600"
              />
            ))}
          </div>

          <div className="text-center">
            {timer > 0 ? (
              <p className="text-xs text-slate-500">
                Resend code in <span className="font-semibold text-slate-700">{timer}s</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${resending ? "animate-spin" : ""}`} />{" "}
                {resending ? "Resending..." : "Resend verification code"}
              </button>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-3 pt-2">
          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                Verify & Continue <ArrowRight className="w-4 h-4 ml-1.5" />
              </>
            )}
          </Button>

          <Link
            href="/login"
            className="text-center text-xs text-slate-500 hover:text-slate-800"
          >
            Back to login
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading verification...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
