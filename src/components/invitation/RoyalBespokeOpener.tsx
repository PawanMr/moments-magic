"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Crown, Heart, Music, Pause, Play, Sparkles } from "lucide-react";
import type { Language } from "@/types/database";

interface RoyalBespokeOpenerProps {
  displayTitle: string;
  displayPerson: string;
  displayPartner?: string;
  accentColor: string;
  lang: Language;
  stage: "sealed" | "breaking" | "opening";
  hasMusic?: boolean;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  onReveal: () => void;
}

const SUNSET_SPARKLES = [
  { left: "12%", top: "20%", size: "w-4 h-4", delay: 0, dur: 4.8 },
  { left: "28%", top: "14%", size: "w-3 h-3", delay: 0.9, dur: 4.2 },
  { left: "48%", top: "18%", size: "w-4 h-4", delay: 0.4, dur: 5.1 },
  { left: "72%", top: "15%", size: "w-3.5 h-3.5", delay: 1.2, dur: 4.6 },
  { left: "88%", top: "24%", size: "w-4 h-4", delay: 0.6, dur: 5.0 },
  { left: "20%", top: "48%", size: "w-3 h-3", delay: 1.5, dur: 4.4 },
  { left: "82%", top: "46%", size: "w-3.5 h-3.5", delay: 0.7, dur: 4.9 },
];

export function RoyalBespokeOpener({
  displayTitle,
  displayPerson,
  displayPartner,
  accentColor,
  lang,
  stage,
  hasMusic = false,
  musicPlaying = false,
  onToggleMusic,
  onReveal,
}: RoyalBespokeOpenerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [arrived, setArrived] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      setArrived(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setArrived(true);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const isOpening = stage === "breaking" || stage === "opening";

  const handleEnter = () => {
    if (hasMusic && onToggleMusic && !musicPlaying) {
      onToggleMusic();
    }
    onReveal();
  };

  return (
    <div className="relative z-10 min-h-[calc(100svh-104px)] sm:min-h-[calc(100svh-60px)] w-full flex flex-col items-center justify-between px-4 pt-8 pb-6 sm:pt-12 sm:pb-8 overflow-hidden bg-[#2B1B1D]">
      {/* Full-Screen Golden-Hour Sunset Landscape */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/wedding/royal-sunset-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-bottom"
      />

      {/* Cinematic Warm Atmospheric Vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3A1E29]/45 via-[#D99B66]/10 to-[#2B161E]/55"
        aria-hidden="true"
      />

      {/* Floating Sunlit Golden Particles */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SUNSET_SPARKLES.map((s, idx) => (
            <motion.div
              key={idx}
              animate={{
                y: [0, -18, 0],
                opacity: [0.25, 0.88, 0.25],
                scale: [0.85, 1.15, 0.85],
              }}
              transition={{ repeat: Infinity, duration: s.dur, delay: s.delay, ease: "easeInOut" }}
              style={{ left: s.left, top: s.top }}
              className="absolute text-[#FFE8B6]"
            >
              <Sparkles className={s.size} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Top Royal Bespoke Header */}
      <div className="relative z-10 text-center space-y-2.5 max-w-xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D99F]/60 bg-[#3A1E29]/45 backdrop-blur-md px-4 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-[#FFF4DC] shadow-sm">
          <Crown className="w-3.5 h-3.5 text-[#F5D99F]" />
          {lang === "si" ? "රෝයල් බෙස්පෝක් සූට්" : "Royal Bespoke Suite"}
        </span>

        <p className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#FFF4DC]/90 drop-shadow-sm">
          {displayTitle || (lang === "si" ? "මංගල ආරාධනාව" : "The Wedding Celebration Of")}
        </p>

        <h1 className="font-serif-luxury italic text-3xl sm:text-5xl text-[#FFF9F2] drop-shadow-[0_4px_16px_rgba(43,22,30,0.65)] tracking-tight">
          {displayPerson}
          {displayPartner ? (
            <>
              <span className="mx-2.5 not-italic text-2xl sm:text-4xl text-[#F5D99F]">
                &amp;
              </span>
              {displayPartner}
            </>
          ) : null}
        </h1>

        {hasMusic && onToggleMusic && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onToggleMusic}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#F5D99F]/50 bg-[#2B161E]/45 backdrop-blur-md px-3.5 py-1 text-[11px] font-semibold text-[#FFF4DC] hover:bg-[#2B161E]/70 transition-colors"
              aria-label={musicPlaying ? "Pause wedding music" : "Play wedding music"}
            >
              {musicPlaying ? (
                <>
                  <Pause className="w-3 h-3 text-[#F5D99F]" />
                  <span>{lang === "si" ? "සංගීතය නවතන්න" : "Pause Music"}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#F5D99F]" />
                  <Music className="w-3 h-3 text-[#E8A0B5]" />
                  <span>{lang === "si" ? "සංගීතය වාදනය" : "Play Music"}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Center Stage: Vintage Luxury Wedding Car Driving Through Sunset */}
      <div className="relative z-10 w-full max-w-2xl mx-auto mt-auto pt-4 flex items-end justify-center translate-y-6 sm:translate-y-8">
        <div className={prefersReducedMotion ? "" : "animate-royal-car-drive"}>
          <div className={prefersReducedMotion ? "" : "animate-royal-car-cruise"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/royal-vintage-car.png"
              alt="Vintage luxury wedding car carrying Kandyan bride and groom"
              className="w-[310px] sm:w-[480px] md:w-[540px] h-auto object-contain select-none drop-shadow-[0_18px_32px_rgba(32,14,18,0.45)]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Cinematic Reveal CTA */}
      <div className="relative z-20 w-full max-w-sm mx-auto min-h-[90px] flex items-center justify-center">
        <AnimatePresence>
          {arrived && !isOpening && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <button
                type="button"
                onClick={handleEnter}
                aria-label="Open Invitation"
                className="touch-manipulation group w-full rounded-[2.5rem] border border-[#F5D99F]/85 bg-[#FFF9F2]/92 backdrop-blur-md px-7 py-4 sm:py-5 hover:bg-[#FFFFFF] hover:-translate-y-0.5 active:scale-[0.98] transition-all shadow-[0_22px_50px_-18px_rgba(24,10,16,0.55)]"
              >
                <span className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.28em] text-[#8D3155]">
                  <Heart className="w-3.5 h-3.5 fill-current text-[#C6537B]" />
                  <span>{lang === "si" ? "ආරාධනාව විවෘත කරන්න" : "Open Invitation"}</span>
                </span>
                <span
                  className="mx-auto my-2 block h-px w-12 transition-all duration-300 group-hover:w-20"
                  style={{ backgroundColor: accentColor }}
                />
                <span className="block text-[10px] font-medium uppercase tracking-[0.24em] text-[#81727A]">
                  {lang === "si" ? "සැමරුමට පිවිසෙන්න" : "Tap to Enter Our Story"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
