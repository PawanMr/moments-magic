"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

function ResetPasswordForm() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/auth/login"), 1500);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full luxury-card rounded-3xl p-8 space-y-6">
      <div className="text-center space-y-1.5">
        <Link href="/" className="inline-flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C5A46D] to-[#A66C72] flex items-center justify-center text-[#FFFCF8] font-serif-luxury italic text-sm">
            M
          </div>
          <span className="font-serif-luxury text-lg font-semibold text-[#352923]">
            Moments &amp; Magic
          </span>
        </Link>
        <h1 className="font-serif-luxury text-3xl font-semibold">
          {t.auth.resetTitle}
        </h1>
      </div>

      {!token && !success && (
        <div className="rounded-xl bg-[#F6EDE5] border border-[#C5A46D] px-4 py-3 text-xs text-[#352923]">
          No reset token detected in the URL. If you are using local mode, request a link from{" "}
          <Link href="/auth/forgot-password" className="underline text-[#A66C72] font-semibold">
            Forgot Password
          </Link>{" "}
          first.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
          {error}
        </div>
      )}

      {success ? (
        <div className="rounded-xl bg-[#F6EDE5] border border-[#C5A46D] px-4 py-3 text-sm text-center">
          Password updated! Redirecting to Sign In...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#A66C72] text-[#FFFCF8] font-semibold text-sm inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Update Password</span>
          </button>
        </form>
      )}

      <div className="text-center text-xs">
        <Link href="/auth/login" className="text-[#A66C72] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-sm text-[#76645B]">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
