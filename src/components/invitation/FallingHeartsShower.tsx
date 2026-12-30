"use client";

import React from "react";

interface FallingHeartsShowerProps {
  active: boolean;
  primaryColor?: string;
  accentColor?: string;
}

const HEART_ITEMS = [
  { left: "4%", size: 18, delay: 0.0, dur: 4.2, sway: "22px", tone: "rose" },
  { left: "9%", size: 24, delay: 0.45, dur: 4.8, sway: "-18px", tone: "blush" },
  { left: "15%", size: 14, delay: 0.15, dur: 3.9, sway: "16px", tone: "gold" },
  { left: "21%", size: 22, delay: 0.75, dur: 4.6, sway: "-24px", tone: "deep" },
  { left: "27%", size: 16, delay: 0.3, dur: 4.4, sway: "20px", tone: "rose" },
  { left: "33%", size: 26, delay: 0.9, dur: 5.0, sway: "-15px", tone: "blush" },
  { left: "39%", size: 15, delay: 0.2, dur: 4.1, sway: "26px", tone: "deep" },
  { left: "45%", size: 20, delay: 0.6, dur: 4.7, sway: "-20px", tone: "gold" },
  { left: "51%", size: 28, delay: 0.05, dur: 5.1, sway: "18px", tone: "rose" },
  { left: "57%", size: 16, delay: 0.55, dur: 4.3, sway: "-22px", tone: "blush" },
  { left: "63%", size: 22, delay: 0.85, dur: 4.9, sway: "24px", tone: "deep" },
  { left: "69%", size: 14, delay: 0.25, dur: 4.0, sway: "-16px", tone: "rose" },
  { left: "75%", size: 24, delay: 0.65, dur: 4.6, sway: "20px", tone: "gold" },
  { left: "81%", size: 18, delay: 0.4, dur: 4.5, sway: "-24px", tone: "blush" },
  { left: "87%", size: 22, delay: 0.95, dur: 4.8, sway: "18px", tone: "deep" },
  { left: "93%", size: 16, delay: 0.12, dur: 4.2, sway: "-18px", tone: "rose" },
  // Second soft wave
  { left: "12%", size: 20, delay: 1.4, dur: 4.6, sway: "20px", tone: "deep" },
  { left: "24%", size: 15, delay: 1.7, dur: 4.1, sway: "-22px", tone: "blush" },
  { left: "36%", size: 22, delay: 1.25, dur: 4.8, sway: "18px", tone: "gold" },
  { left: "48%", size: 17, delay: 1.55, dur: 4.3, sway: "-18px", tone: "rose" },
  { left: "60%", size: 25, delay: 1.85, dur: 5.0, sway: "24px", tone: "blush" },
  { left: "72%", size: 16, delay: 1.35, dur: 4.4, sway: "-20px", tone: "deep" },
  { left: "84%", size: 21, delay: 1.65, dur: 4.7, sway: "16px", tone: "rose" },
  { left: "95%", size: 14, delay: 1.9, dur: 4.2, sway: "-14px", tone: "gold" },
];

export function FallingHeartsShower({
  active,
  primaryColor = "#C68F91",
  accentColor = "#C5A46D",
}: FallingHeartsShowerProps) {
  if (!active) return null;

  const getColor = (tone: string) => {
    switch (tone) {
      case "deep":
        return "#A66C72";
      case "blush":
        return "#E8B4BC";
      case "gold":
        return accentColor;
      default:
        return primaryColor;
    }
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
      data-testid="falling-hearts-shower"
    >
      {HEART_ITEMS.map((item, idx) => (
        <span
          key={idx}
          className="animate-heart-fall absolute -top-8 opacity-0"
          style={
            {
              left: item.left,
              animationDelay: `${item.delay}s`,
              animationDuration: `${item.dur}s`,
              "--heart-sway": item.sway,
            } as React.CSSProperties
          }
        >
          <svg
            viewBox="0 0 24 24"
            width={item.size}
            height={item.size}
            fill={getColor(item.tone)}
            className="drop-shadow-[0_4px_8px_rgba(166,108,114,0.28)]"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </span>
      ))}
    </div>
  );
}
