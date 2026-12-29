"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [localResetPath, setLocalResetPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset link.");
      } else {
        setMessage(data.message);
        if (data.localResetPath) setLocalResetPath(data.localResetPath);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full luxury-card rounded-3xl p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-serif-luxury text-3xl font-semibold">{t.auth.forgotTitle}</h1>
          <p className="text-sm text-[#76645B]">
            Enter your email address to receive password reset instructions.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-[#F6EDE5] border border-[#C5A46D] px-4 py-3 text-sm text-[#352923] space-y-2">
            <p>{message}</p>
            {localResetPath && (
              <Link
                href={localResetPath}
                className="inline-block text-xs font-semibold underline text-[#A66C72]"
              >
                Open Local Development Reset Link
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#352923] text-[#FFFCF8] font-semibold text-sm inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Send Reset Link</span>
          </button>
        </form>

        <div className="text-center text-xs">
          <Link href="/auth/login" className="text-[#A66C72] hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
