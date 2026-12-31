"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { Package } from "@/types/database";

interface PricingTiersSectionProps {
  packages: Package[];
}

export function PricingTiersSection({ packages }: PricingTiersSectionProps) {
  const { language, currency } = useI18n();
  const isSi = language === "si";

  const activePackages = [...packages]
    .filter((p) => p.is_active !== false)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <section
      id="pricing"
      className="py-16 sm:py-24 bg-gradient-to-b from-[#FFF9F8] via-[#F8E8ED]/65 to-[#FFF9F8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A15B]/50 bg-[#FFFFFF] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D3155] shadow-sm">
            <Sparkles className="w-3 h-3 text-[#C6A15B]" />
            {isSi ? "පැකේජ මිල ගණන්" : "Package-Based Pricing"}
          </span>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#30232A]">
            {isSi ? "ඔබේ සැමරුමට ගැලපෙන පැකේජය" : "Choose Your Celebration Package"}
          </h2>
          <p className="text-sm sm:text-base text-[#81727A]">
            {isSi
              ? "ඕනෑම ආරාධනා නිර්මාණයක් තෝරා ගන්න — මිල තීරණය වන්නේ ඔබ තෝරන පැකේජය අනුව පමණි."
              : "Pick any design from our gallery — templates are included inside your chosen package with simple one-time pricing."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch pt-3">
          {activePackages.map((pkg) => {
            const features = isSi ? pkg.features_si : pkg.features_en;
            const discount = Number(pkg.discount_percent || 0);
            const rawAmount = currency === "USD" ? Number(pkg.price_usd) : Number(pkg.price_lkr);
            const finalAmount =
              discount > 0 ? Math.round(rawAmount * (1 - discount / 100)) : rawAmount;
            const formattedRaw =
              currency === "USD"
                ? `$${rawAmount.toLocaleString()}`
                : `LKR ${rawAmount.toLocaleString()}`;
            const formattedFinal =
              currency === "USD"
                ? `$${finalAmount.toLocaleString()}`
                : `${finalAmount.toLocaleString()}`;

            return (
              <div
                key={pkg.id}
                className={`relative rounded-[2rem] p-7 sm:p-8 flex flex-col h-full transition-all duration-300 hover:-translate-y-1.5 ${
                  pkg.is_popular
                    ? "border-2 border-[#C6537B] bg-[#FFFFFF] shadow-[0_26px_60px_-24px_rgba(198,83,123,0.32)] ring-1 ring-[#C6A15B]/30"
                    : "border border-[#F0DCE3] bg-[#FFFFFF] shadow-[0_16px_42px_-24px_rgba(141,49,85,0.16)]"
                }`}
              >
                {pkg.is_popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C6537B] to-[#8D3155] text-[#FFFFFF] px-4 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-[#F7DCE4]" />
                    {isSi ? "වඩාත් ජනප්‍රිය" : "Most Popular"}
                  </span>
                )}

                <div className="space-y-2.5">
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#30232A]">
                    {isSi ? pkg.name_si : pkg.name_en}
                  </h3>
                  <p className="text-sm text-[#81727A] leading-relaxed min-h-[40px]">
                    {isSi ? pkg.description_si : pkg.description_en}
                  </p>
                </div>

                {/* Price Block */}
                <div className="pt-5 pb-6 border-b border-[#F0DCE3] space-y-1">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    {currency === "LKR" && (
                      <span className="text-xs font-semibold text-[#81727A]">LKR</span>
                    )}
                    <span className="font-serif-luxury text-4xl font-semibold tabular-nums text-[#C6537B] leading-none">
                      {formattedFinal}
                    </span>
                    <span className="text-xs text-[#81727A]">
                      {isSi ? "එක වරක්" : "one-time"}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="line-through text-[#81727A]">{formattedRaw}</span>
                      <span className="rounded-full bg-[#F8E8ED] px-2 py-0.5 font-semibold text-[#8D3155]">
                        Save {discount}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Features List */}
                <ul className="space-y-3 flex-1 py-6">
                  {features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-[#30232A]/90 leading-snug"
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                          pkg.is_popular
                            ? "bg-[#F8E8ED] text-[#C6537B]"
                            : "bg-[#FFF9F8] border border-[#E8A0B5]/70 text-[#8D3155]"
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Pinned Bottom CTA */}
                <div className="mt-auto space-y-2.5">
                  <Link
                    href={`/order?package=${encodeURIComponent(pkg.slug)}`}
                    className={`w-full rounded-full py-3.5 px-6 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                      pkg.is_popular
                        ? "bg-[#C6537B] text-[#FFFFFF] hover:bg-[#A83D65] shadow-[0_14px_28px_-12px_rgba(198,83,123,0.55)]"
                        : "border border-[#C6A15B] bg-[#FFFFFF] text-[#30232A] hover:bg-[#F8E8ED] hover:border-[#C6537B]"
                    }`}
                  >
                    <span>{isSi ? "මෙම පැකේජය තෝරන්න" : "Select Package"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {pkg.slug.includes("royal") && (
                    <Link
                      href="/i/kavinda-and-nethmi-wedding?style=royal-bespoke"
                      className="block text-center text-xs font-semibold text-[#8D3155] hover:text-[#C6537B] underline underline-offset-4 transition-colors"
                    >
                      {isSi ? "සජීවී රෝයල් දසුන බලන්න →" : "Preview Sunset Car Experience →"}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-[#81727A]">
          {isSi
            ? "සියලුම පැකේජවලට අභිරුචි ලින්ක් එකක් සහ ජංගම දුරකථන හිතකාමී නිර්මාණයක් ඇතුළත් වේ."
            : "Every package includes a shareable custom URL and mobile-responsive experience."}
        </p>
      </div>
    </section>
  );
}
