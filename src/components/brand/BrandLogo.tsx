"use client";

import React from "react";

interface BrandLogoProps {
  variant?: "horizontal" | "icon";
  theme?: "light" | "dark";
  className?: string;
}

export function BrandLogoMark({
  theme = "light",
  className = "w-10 h-10",
}: {
  theme?: "light" | "dark";
  className?: string;
}) {
  const isDark = theme === "dark";
  const frameFill = isDark ? "#C6537B" : "#FFF9F8";
  const monogramStroke = isDark ? "#FFF9F8" : "#C6537B";
  const gold = "#C6A15B";
  const goldLight = "#DFC387";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle Outer Champagne Crest */}
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        fill={frameFill}
        stroke={gold}
        strokeWidth="1.75"
      />
      {/* Minimal Golden Envelope Flap */}
      <path
        d="M12 22 L32 36 L52 22"
        stroke={goldLight}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
      {/* Envelope Base */}
      <rect
        x="12"
        y="20"
        width="40"
        height="27"
        rx="4"
        stroke={gold}
        strokeWidth="1.5"
      />
      {/* Artistic Interlocked M&M Monogram */}
      <text
        x="32"
        y="40.5"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="16"
        fontWeight="600"
        letterSpacing="0.5"
        fill={monogramStroke}
      >
        M<tspan fill={gold} fontSize="13" fontStyle="italic">&amp;</tspan>M
      </text>
      {/* Tiny Golden Magic Spark */}
      <path
        d="M32 9.5 L33.4 13.1 L37 14.5 L33.4 15.9 L32 19.5 L30.6 15.9 L27 14.5 L30.6 13.1 Z"
        fill={gold}
      />
    </svg>
  );
}

export function BrandLogo({
  variant = "horizontal",
  theme = "light",
  className = "",
}: BrandLogoProps) {
  const isDark = theme === "dark";

  if (variant === "icon") {
    return <BrandLogoMark theme={theme} className={className || "w-10 h-10"} />;
  }

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <BrandLogoMark
        theme={theme}
        className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-300 group-hover:scale-105"
      />
      <div className="leading-tight">
        <span
          className={`block font-serif-luxury text-lg sm:text-[21px] font-semibold tracking-tight ${
            isDark ? "text-[#FFF9F8]" : "text-[#C6537B]"
          }`}
        >
          Moments <span className="italic font-normal text-[#C6A15B]">&amp;</span> Magic
        </span>
        <span
          className={`hidden sm:block text-[9.5px] uppercase tracking-[0.26em] font-medium ${
            isDark ? "text-[#E8A0B5]" : "text-[#81727A]"
          }`}
        >
          Every Moment Deserves Magic
        </span>
      </div>
    </div>
  );
}
