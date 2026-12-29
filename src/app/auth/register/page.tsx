"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

export default function RegisterPage() {
  const { t, language } = useI18n();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Sri Lanka");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          country,
          password,
          preferredLanguage: language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register.");
      } else if (data.requiresEmailConfirmation) {
        setConfirmationMsg(
          "Account created! Please check your email inbox to confirm your address before signing in."
        );
      } else {
        const nextParam = new URLSearchParams(window.location.search).get("next");
        const safeNext =
          nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
            ? nextParam
            : null;
        router.push(safeNext || "/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] flex flex-col items-center justify-center p-4 py-10">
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
          <h1 className="font-serif-luxury text-3xl font-semibold">{t.auth.registerTitle}</h1>
          <p className="text-sm text-[#76645B]">
            Track orders, preview invitations, and request revisions seamlessly.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
            {error}
          </div>
        )}

        {confirmationMsg && (
          <div className="rounded-xl bg-[#F6EDE5] border border-[#C5A46D] px-4 py-3 text-sm text-[#352923]">
            {confirmationMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
              {t.auth.fullName} *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
              {t.auth.email} *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                {t.auth.phone}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                {t.auth.country}
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
              >
                <option value="Sri Lanka">Sri Lanka</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Other">Other International</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
              {t.auth.password} (min 8 characters) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{t.auth.createAccount}</span>
          </button>
        </form>

        <div className="text-center text-sm text-[#76645B] pt-2 border-t border-[#E7D8CB]">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-[#A66C72] font-semibold hover:underline">
            {t.auth.signIn}
          </Link>
        </div>
      </div>
    </div>
  );
}
