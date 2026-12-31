"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Heart } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { Package } from "@/types/database";

interface PricingTiersSectionProps {
  packages: Package[];
}

export function PricingTiersSection({ packages }: PricingTiersSectionProps) {
  const { language, currency } = useI18n();
  const isSi = language === "si";

  const sorted = [...packages].sort((a, b) => a.display_order - b.display_order);

  // Build 4-column layout using live Supabase packages; append Signature Luxe concierge tier if DB has 3
  const luxeFallback = {
    id: "signature-luxe-concierge",
    slug: "signature-luxe",
    name_en: "Signature Luxe",
    name_si: "Signature Luxe",
    description_en: "Our most exclusive done-for-you service, handled personally",
    description_si: "ඔබ වෙනුවෙන්ම සම්පූර්ණයෙන්ම නිර්මාණය කරන අති විශේෂ පැකේජය",
    price_lkr: 100000,
    price_usd: 349,
    features_en: [
      "Your own custom domain",
      "Full done-for-you concierge service",
      "Full custom illustration & animation",
      "Invitations for all wedding events",
      "Dedicated designer & support person",
      "Priority WhatsApp response",
      "Express delivery",
    ],
    features_si: [
      "ඔබගේම custom domain නාමය",
      "සම්පූර්ණ concierge සේවාව",
      "විශේෂ නිර්මාණ සහ සජීවීකරණ",
      "සියලුම මංගල උත්සව සඳහා ආරාධනා",
      "කැපවූ නිර්මාණකරුවෙකුගේ සහාය",
      "ප්‍රමුඛ WhatsApp සහාය",
      "කඩිනම් භාරදීම",
    ],
    is_popular: false,
    isLuxe: true,
    ctaLabel: isSi ? "අප හා කතා කරන්න" : "Talk to us",
    href: "/contact",
  };

  type DisplayTier = {
    id: string;
    slug: string;
    name_en: string;
    name_si: string;
    description_en: string;
    description_si: string;
    price_lkr: number;
    price_usd: number;
    features_en: string[];
    features_si: string[];
    is_popular: boolean;
    isLuxe: boolean;
    ctaLabel: string;
    href: string;
  };

  const displayTiers: DisplayTier[] = sorted.slice(0, 4).map((pkg, idx) => {
    const isLuxe = idx === 3 || pkg.slug.includes("luxe");
    const ctaLabel = isLuxe
      ? isSi
        ? "අප හා කතා කරන්න"
        : "Talk to us"
      : idx === 2
        ? isSi
          ? "විශේෂ නිර්මාණයක් ඉල්ලන්න"
          : "Request Custom Design"
        : isSi
          ? "නොමිලේ පෙරදසුනක් සාදන්න"
          : "Create Free Preview";

    return {
      id: pkg.id,
      slug: pkg.slug,
      name_en: pkg.name_en,
      name_si: pkg.name_si,
      description_en: pkg.description_en,
      description_si: pkg.description_si,
      price_lkr: pkg.price_lkr,
      price_usd: pkg.price_usd,
      features_en: Array.isArray(pkg.features_en) ? pkg.features_en : [],
      features_si: Array.isArray(pkg.features_si) ? pkg.features_si : [],
      is_popular: pkg.is_popular,
      isLuxe,
      ctaLabel,
      href: isLuxe ? "/contact" : `/order?package=${encodeURIComponent(pkg.slug)}`,
    };
  });

  if (displayTiers.length === 3) {
    displayTiers.push(luxeFallback);
  }

  return (
    <section id="pricing" className="py-16 sm:py-24 bg-[#F8F1F3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#171923] font-sans">
            {isSi ? "සරල, පැහැදිලි මිල ගණන්" : "Simple, one-time pricing"}
          </h2>
          <p className="text-sm sm:text-base text-[#737783]">
            {isSi
              ? "මාසික ගාස්තු නැත. ඔබ ප්‍රකාශයට පත් කර බෙදා ගන්නා විට පමණක් ගෙවන්න."
              : "No monthly fees. Pay once, only when you publish and start sharing."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch pt-3">
          {displayTiers.map((tier) => {
            const features = isSi ? tier.features_si : tier.features_en;
            const amountFormatted =
              currency === "USD"
                ? `$${Number(tier.price_usd).toLocaleString()}`
                : `${Number(tier.price_lkr).toLocaleString()}`;

            return (
              <div
                key={tier.id}
                className={`relative rounded-[1.5rem] p-6 sm:p-7 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 ${
                  tier.isLuxe
                    ? "border-[1.5px] border-[#801C43] bg-gradient-to-b from-[#FDF5F7] to-[#F7E8EC] shadow-[0_18px_40px_-24px_rgba(128,28,67,0.3)]"
                    : tier.is_popular
                      ? "border-2 border-[#D92959] bg-[#FFFFFF] shadow-[0_22px_50px_-22px_rgba(217,41,89,0.28)]"
                      : "border border-[#ECE3E6] bg-[#FFFFFF] shadow-[0_14px_34px_-22px_rgba(23,25,35,0.16)]"
                }`}
              >
                {tier.is_popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-[#D92959] text-[#FFFFFF] px-4 py-1 text-[11px] font-bold shadow-md whitespace-nowrap">
                    <Heart className="w-3 h-3 fill-current" />
                    {isSi ? "වඩාත් ජනප්‍රිය" : "Most popular"}
                  </span>
                )}

                <div className="space-y-3">
                  <h3
                    className={`text-lg font-bold font-sans ${
                      tier.isLuxe ? "text-[#801C43]" : "text-[#171923]"
                    }`}
                  >
                    {isSi ? tier.name_si : tier.name_en}
                  </h3>
                  <p className="text-xs text-[#737783] leading-relaxed min-h-[34px]">
                    {isSi ? tier.description_si : tier.description_en}
                  </p>
                </div>

                {/* Large Price Display */}
                <div className="pt-5 pb-6 flex items-baseline gap-1.5 flex-wrap">
                  {currency === "LKR" && (
                    <span className="text-xs font-medium text-[#737783]">Rs.</span>
                  )}
                  <span className="text-[2.15rem] sm:text-[2.35rem] font-extrabold tracking-tight tabular-nums text-[#171923] leading-none">
                    {amountFormatted}
                  </span>
                  <span className="text-xs text-[#737783]">one-time</span>
                </div>

                {/* Features List */}
                <ul className="space-y-3 flex-1 pb-8">
                  {features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[13px] text-[#353945] leading-snug">
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                          tier.isLuxe
                            ? "bg-[#EED6DE] text-[#801C43]"
                            : tier.is_popular
                              ? "bg-[#FCE0E8] text-[#D92959]"
                              : "bg-[#F3ECEE] text-[#4E5361]"
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Pinned CTA */}
                <Link
                  href={tier.href}
                  className={`mt-auto w-full rounded-full py-3.5 px-5 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                    tier.isLuxe
                      ? "bg-[#801C43] text-[#FFFFFF] hover:bg-[#661434] shadow-md"
                      : tier.is_popular
                        ? "bg-[#D92959] text-[#FFFFFF] hover:bg-[#BF1F4B] shadow-md"
                        : "border border-[#D8D0D3] bg-[#FFFFFF] text-[#171923] hover:border-[#D92959] hover:text-[#D92959]"
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-[#737783]">
          {isSi
            ? "ඔබ ප්‍රකාශයට පත් කර බෙදා ගන්නා විට පමණක් එක වරක් ගෙවන්න."
            : "You pay once, only when you publish and start sharing."}
        </p>
      </div>
    </section>
  );
}
