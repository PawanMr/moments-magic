"use client";

import React from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] flex items-center justify-center p-6">
      <div className="max-w-lg w-full luxury-card rounded-3xl p-10 text-center space-y-5">
        <span className="block text-xs uppercase tracking-[0.25em] text-[#A66C72] font-semibold">
          Unexpected Error
        </span>
        <h1 className="font-serif-luxury text-3xl font-semibold text-[#352923]">
          Something Went Gently Wrong
        </h1>
        <p className="text-sm text-[#76645B]">
          Please try refreshing this page. If the issue persists, contact our studio concierge.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-[#A66C72] text-[#FFFCF8] px-6 py-3 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-6 py-3 text-xs font-semibold"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
