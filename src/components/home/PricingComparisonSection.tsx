"use client";

import React from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { Package } from "@/types/database";

export interface ComparisonSettings {
  guestCount?: number;
  cardsCostLkr?: number;
  designerCostLkr?: number;
  deliveryCostLkr?: number;
  reprintCostLkr?: number;
}

interface PricingComparisonSectionProps {
  packages: Package[];
  comparisonConfig?: ComparisonSettings;
}

const BENEFITS_EN = [
  "Any design from the gallery, personalised for you",
  "Unlimited personalised guest links, sent on WhatsApp",
  "Live RSVP dashboard and link-open tracking",
  "Google Maps, add to calendar, countdown, photo gallery",
  "Seating plan and wedding planning tools",
  "Edit anytime, even after sending",
];

const BENEFITS_SI = [
  "ගැලරියේ ඕනෑම නිර්මාණයක් ඔබට අනුව සකස් කර ගන්න",
  "WhatsApp හරහා යැවිය හැකි අසීමිත පුද්ගලික ලින්ක්",
  "සජීවී RSVP පුවරුව සහ අමුත්තන්ගේ ප්‍රතිචාර",
  "Google Maps, කවුන්ට්ඩවුන්, ඡායාරූප ගැලරිය",
  "අමුත්තන්ගේ ලැයිස්තුව සහ සැලසුම් මෙවලම්",
  "යැවීමෙන් පසුවත් ඕනෑම වේලාවක වෙනස් කරන්න",
];

export function PricingComparisonSection({
  packages,
  comparisonConfig,
}: PricingComparisonSectionProps) {
  const { language, currency } = useI18n();
  const isSi = language === "si";

  const sortedByPrice = [...packages].sort((a, b) =>
    currency === "USD" ? a.price_usd - b.price_usd : a.price_lkr - b.price_lkr
  );
  const starterPkg = sortedByPrice[0];
  const digitalPriceLkr = starterPkg?.price_lkr || 4500;
  const digitalPriceUsd = starterPkg?.price_usd || 19;

  const cardsCostLkr = comparisonConfig?.cardsCostLkr ?? 45000;
  const designerCostLkr = comparisonConfig?.designerCostLkr ?? 8000;
  const deliveryCostLkr = comparisonConfig?.deliveryCostLkr ?? 4500;
  const reprintCostLkr = comparisonConfig?.reprintCostLkr ?? 9000;
  const guestCount = comparisonConfig?.guestCount ?? 200;

  const printedTotalLkr = cardsCostLkr + designerCostLkr + deliveryCostLkr + reprintCostLkr;
  const printedTotalUsd = 240;

  const savingsLkr = Math.max(0, printedTotalLkr - digitalPriceLkr);
  const savingsUsd = Math.max(0, printedTotalUsd - digitalPriceUsd);

  const formattedDigital =
    currency === "USD"
      ? `$${digitalPriceUsd.toLocaleString()}`
      : `Rs. ${digitalPriceLkr.toLocaleString()}`;
  const formattedDigitalShort =
    currency === "USD"
      ? `$${digitalPriceUsd.toLocaleString()}`
      : digitalPriceLkr.toLocaleString();
  const formattedPrintedTotal =
    currency === "USD"
      ? `$${printedTotalUsd.toLocaleString()}`
      : `Rs. ${printedTotalLkr.toLocaleString()}`;
  const formattedSavings =
    currency === "USD"
      ? `$${savingsUsd.toLocaleString()}`
      : `Rs. ${savingsLkr.toLocaleString()}`;

  const benefits = isSi ? BENEFITS_SI : BENEFITS_EN;

  const receiptLines =
    currency === "USD"
      ? [
          { label: "Cards, 200 × $0.85", amount: "$170" },
          { label: "Designer", amount: "$30" },
          { label: "Delivery / courier", amount: "$15" },
          { label: "Reprint after list changes", amount: "$25" },
        ]
        : [
            { label: `Cards, ${guestCount} × Rs. ${Math.round(cardsCostLkr / guestCount)}`, amount: cardsCostLkr.toLocaleString() },
            { label: "Designer", amount: designerCostLkr.toLocaleString() },
            { label: "Delivery / courier", amount: deliveryCostLkr.toLocaleString() },
            { label: "Reprint after list changes", amount: reprintCostLkr.toLocaleString() },
          ];

  return (
    <section
      id="comparison"
      className="py-16 sm:py-24 bg-[#F8F1F3] border-y border-[#ECE0E4]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Column: Bold Headline & 2-Column Benefits */}
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-[2.25rem] sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#171923] leading-[1.08] font-sans">
            {isSi ? "මුද්‍රිත කාඩ් බිල," : "The printer’s bill,"}
            <span className="block mt-1">
              <span className="relative inline-block text-[#171923]">
                {currency === "USD" ? "$200+." : "Rs. 50,000+."}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3.5px] sm:h-[4px] bg-[#D92959] rounded-full"
                />
              </span>
            </span>
            <span className="block mt-1">
              {isSi ? "ඔබට, " : "Yours, "}
              <span className="text-[#D92959]">{formattedDigital}.</span>{" "}
              {isSi ? "එක වරක්." : "Once."}
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#737783] leading-relaxed max-w-xl">
            {isSi
              ? "අමුත්තන් 200කගේ මුද්‍රිත ආරාධනා පත් සඳහා රු. 50,000කට වඩා වැය වන අතර ඒවා සංස්කරණය කිරීමට හෝ ප්‍රතිචාර ලුහුබැඳීමට නොහැකිය."
              : "A 200-guest printed order in Colombo easily passes Rs. 50,000, for cards that can’t be edited, can’t be tracked, and get lost in a handbag."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-2 max-w-2xl">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#F7DCE4] text-[#D92959] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
                <span className="text-sm text-[#171923]/85 leading-snug">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Paper Receipt Cost Breakdown Card */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[390px]">
            {/* Receipt Printer Slot */}
            <div
              className="mx-auto h-3 w-[104%] -ml-[2%] rounded-full bg-gradient-to-b from-[#DDD4D7] to-[#EFE9EB] shadow-inner"
              aria-hidden="true"
            />

            {/* White Receipt Body */}
            <div className="relative -mt-1 rounded-t-md bg-[#FFFFFF] px-7 sm:px-8 pt-8 pb-9 shadow-[0_24px_60px_-24px_rgba(23,25,35,0.22)] border-x border-[#EDE4E7]">
              <div className="text-center pb-6 border-b border-dashed border-[#DCD3D6]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#171923]">
                  {isSi ? "මුද්‍රිත ආරාධනා" : "Printed Cards"}
                </p>
                <p className="text-xs text-[#737783] mt-1">
                  {isSi
                    ? "සාමාන්‍ය කොළඹ මංගල්‍යය · අමුත්තන් 200"
                    : "Typical Colombo wedding · 200 guests"}
                </p>
              </div>

              <div className="py-5 space-y-3 text-sm border-b border-dashed border-[#DCD3D6]">
                {receiptLines.map((line) => (
                  <div key={line.label} className="flex items-center justify-between gap-4">
                    <span className="text-[#4B4F5B]">{line.label}</span>
                    <span className="font-medium tabular-nums text-[#171923]">
                      {line.amount}
                    </span>
                  </div>
                ))}
              </div>

              <div className="py-4 space-y-2 text-sm border-b-2 border-[#171923]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#171923] uppercase tracking-wider text-xs">
                    Total
                  </span>
                  <span className="relative font-semibold tabular-nums text-[#171923]">
                    {formattedPrintedTotal}
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#D92959]"
                    />
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#737783]">
                  <span>RSVP tracking</span>
                  <span>not available</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#737783]">
                  <span>Edits after printing</span>
                  <span>not available</span>
                </div>
              </div>

              <div className="pt-5 text-center space-y-3 relative">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#D92959]">
                  Moments &amp; Magic Essential Plan
                </p>
                <div className="flex items-end justify-between gap-3 text-left">
                  <p className="text-xs text-[#4B4F5B]">Everything above, done properly</p>
                  <div className="text-right">
                    <p className="text-3xl font-extrabold tabular-nums text-[#171923] leading-none">
                      {formattedDigitalShort}
                    </p>
                    <p className="text-[11px] font-semibold text-[#D92959] mt-1">
                      You keep {formattedSavings}
                    </p>
                  </div>
                </div>

                {/* Tilted Paid Once Stamp */}
                <div className="-mt-1 flex items-center justify-start">
                  <div className="inline-flex flex-col items-center justify-center rounded-xl border-2 border-[#D92959] px-4 py-1.5 -rotate-[7deg] text-[#D92959] bg-[#FFFFFF]/95 shadow-sm">
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                      Paid Once
                    </span>
                    <span className="text-sm font-extrabold tabular-nums leading-tight">
                      {formattedDigital}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-[#737783] pt-2 tracking-wider">
                  * * * one-time · no subscription * * *
                </p>
              </div>
            </div>

            {/* Perforated Bottom Receipt Edge */}
            <div
              className="h-4 w-full"
              aria-hidden="true"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 10px 10px, transparent 6px, #FFFFFF 6.5px)",
                backgroundSize: "20px 14px",
                backgroundRepeat: "repeat-x",
                filter: "drop-shadow(0 8px 10px rgba(23,25,35,0.08))",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
