"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        const nextParam = new URLSearchParams(window.location.search).get("next");
        const safeNext =
          nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
            ? nextParam
            : null;
        router.push(
          safeNext || (data.user?.role === "admin" ? "/admin" : "/dashboard")
        );
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#C5A46D] to-[#A66C72] flex items-center justify-center text-[#FFFCF8] font-serif-luxury italic">
          M
        </div>
        <span className="font-serif-luxury text-2xl font-semibold text-[#352923]">
          Moments &amp; Magic
        </span>
      </Link>

      <div className="max-w-md w-full luxury-card rounded-3xl p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-serif-luxury text-3xl font-semibold">{t.auth.loginTitle}</h1>
          <p className="text-sm text-[#76645B]">
            Access your orders, invitation links, and profile.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
              {t.auth.email}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#76645B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs uppercase tracking-wider text-[#76645B]">
                {t.auth.password}
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-[#A66C72] hover:underline"
              >
                {t.auth.forgotLink}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#76645B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{t.auth.signIn}</span>
          </button>
        </form>

        <div className="text-center text-sm text-[#76645B] pt-2 border-t border-[#E7D8CB]">
          New to Moments &amp; Magic?{" "}
          <Link href="/auth/register" className="text-[#A66C72] font-semibold hover:underline">
            {t.auth.createAccount}
          </Link>
        </div>
      </div>
    </div>
  );
}
