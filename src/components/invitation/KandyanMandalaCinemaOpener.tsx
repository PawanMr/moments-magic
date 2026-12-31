"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Music, Pause, Play, Sparkles } from "lucide-react";
import type { Language } from "@/types/database";

interface KandyanMandalaCinemaOpenerProps {
  displayTitle: string;
  displayPerson: string;
  displayPartner?: string;
  lang: Language;
  stage: "sealed" | "breaking" | "opening";
  hasMusic?: boolean;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  onReveal: () => void;
}

const GOLD_EMBERS = [
  { left: "8%", size: 5, delay: 0.2, dur: 6.2, dx: "22px" },
  { left: "16%", size: 4, delay: 1.4, dur: 5.5, dx: "-18px" },
  { left: "24%", size: 6, delay: 0.7, dur: 6.8, dx: "16px" },
  { left: "34%", size: 3.5, delay: 2.1, dur: 5.8, dx: "-14px" },
  { left: "44%", size: 5, delay: 0.5, dur: 6.5, dx: "20px" },
  { left: "56%", size: 4.5, delay: 1.8, dur: 6.0, dx: "-20px" },
  { left: "66%", size: 6, delay: 0.9, dur: 7.0, dx: "14px" },
  { left: "76%", size: 4, delay: 2.4, dur: 5.6, dx: "-16px" },
  { left: "84%", size: 5.5, delay: 1.1, dur: 6.4, dx: "18px" },
  { left: "92%", size: 4, delay: 0.3, dur: 5.9, dx: "-22px" },
];

export function KandyanMandalaCinemaOpener({
  displayTitle,
  displayPerson,
  displayPartner,
  lang,
  stage,
  hasMusic = false,
  musicPlaying = false,
  onToggleMusic,
  onReveal,
}: KandyanMandalaCinemaOpenerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [ready, setReady] = useState(Boolean(prefersReducedMotion));
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setReady(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setReady(true);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const isOpening = stage === "breaking" || stage === "opening";

  const handleOpen = () => {
    setFlash(true);
    if (hasMusic && onToggleMusic && !musicPlaying) {
      onToggleMusic();
    }
    window.setTimeout(() => {
      onReveal();
    }, 180);
  };

  return (
    <div className="relative z-10 min-h-[calc(100svh-104px)] sm:min-h-[calc(100svh-60px)] w-full flex flex-col items-center justify-between px-4 py-8 sm:py-10 overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#FFFBF2_0%,#F6E9D8_42%,#E7CEB6_76%,#5C1628_118%)]">
      {/* Dramatic Rotating Golden Conic Sunrays */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-25"
        >
          <div
            className="w-[150vmax] h-[150vmax] animate-mandala-spin-reverse"
            style={{
              background:
                "repeating-conic-gradient(from 0deg, rgba(198,161,91,0.45) 0deg 6deg, transparent 6deg 24deg)",
            }}
          />
        </div>
      )}

      {/* Rising Golden Dust Embers */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {GOLD_EMBERS.map((e, i) => (
            <span
              key={i}
              className="animate-cinema-ember absolute bottom-0 rounded-full bg-[#F5D99F] shadow-[0_0_12px_rgba(245,217,159,0.9)]"
              style={
                {
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  animationDelay: `${e.delay}s`,
                  animationDuration: `${e.dur}s`,
                  "--ember-x": e.dx,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Top Cinema Film Title */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-center space-y-2 max-w-lg mx-auto"
      >
        <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.32em] text-[#7A1E34]">
          <span className="h-px w-6 sm:w-10 bg-[#C6A15B]" />
          <span>{lang === "si" ? "කඳුරට රාජකීය මංගල්‍යය" : "Traditional Kandyan Celebration"}</span>
          <span className="h-px w-6 sm:w-10 bg-[#C6A15B]" />
        </div>

        <h1 className="font-serif-luxury italic text-3xl sm:text-5xl text-[#5C1628] drop-shadow-[0_2px_10px_rgba(255,251,242,0.9)] leading-tight">
          {displayPerson}
          {displayPartner ? (
            <>
              <span className="mx-2.5 not-italic text-2xl sm:text-4xl text-[#C6A15B]">
                &amp;
              </span>
              {displayPartner}
            </>
          ) : null}
        </h1>

        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#7A6A6D]">
          {displayTitle || (lang === "si" ? "මංගල ආරාධනාව" : "Request The Pleasure Of Your Company")}
        </p>

        {hasMusic && onToggleMusic && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onToggleMusic}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#C6A15B]/70 bg-[#FFFBF2]/85 backdrop-blur-md px-3.5 py-1 text-[11px] font-semibold text-[#5C1628] hover:bg-[#FFFFFF] transition-colors shadow-sm"
              aria-label={musicPlaying ? "Pause wedding music" : "Play wedding music"}
            >
              {musicPlaying ? (
                <>
                  <Pause className="w-3 h-3 text-[#7A1E34]" />
                  <span>{lang === "si" ? "සංගීතය නවතන්න" : "Pause Music"}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#C6A15B]" />
                  <Music className="w-3 h-3 text-[#7A1E34]" />
                  <span>{lang === "si" ? "සංගීතය වාදනය" : "Play Music"}</span>
                </>
              )}
            </button>
          </div>
        )}
      </motion.div>

      {/* Center Rotating Golden Halo + Cinematic Medallion Push-In */}
      <div className="relative z-10 my-auto py-4 flex items-center justify-center">
        {/* Outer Counter-Rotating Gold Filigree Ring */}
        <svg
          viewBox="0 0 360 360"
          className={`pointer-events-none select-none absolute w-[300px] h-[300px] sm:w-[410px] sm:h-[410px] opacity-80 ${
            prefersReducedMotion ? "" : "animate-mandala-spin"
          }`}
          fill="none"
          aria-hidden="true"
        >
          <circle cx="180" cy="180" r="168" stroke="#C6A15B" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="180" cy="180" r="154" stroke="#7A1E34" strokeWidth="0.75" strokeOpacity="0.45" />
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i * 360) / 16;
            return (
              <g key={i} transform={`rotate(${angle} 180 180)`}>
                <circle cx="180" cy="12" r="3" fill="#C6A15B" />
                <path d="M180 22 L183 30 L180 34 L177 30 Z" fill="#7A1E34" fillOpacity="0.55" />
              </g>
            );
          })}
        </svg>

        {/* Warm Gold Spotlight Behind Medallion */}
        <div
          className="pointer-events-none absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#F5D99F]/45 blur-3xl"
          aria-hidden="true"
        />

        {/* Hero Kandyan Mandala Crest Artwork */}
        <div
          className={`relative rounded-full p-2.5 sm:p-3 bg-gradient-to-br from-[#F5D99F] via-[#C6A15B] to-[#7A1E34] shadow-[0_28px_70px_-20px_rgba(92,22,40,0.48)] ${
            prefersReducedMotion ? "" : "animate-cinema-medallion"
          }`}
        >
          <div className="rounded-full overflow-hidden bg-[#FFFBF6] w-[235px] h-[235px] sm:w-[320px] sm:h-[320px] ring-2 ring-[#FFFBF2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/templates/kandyan-mandala-crest.jpg"
              alt="Kandyan Mandala Crest Bride and Groom"
              className="w-full h-full object-cover scale-[1.08] select-none"
            />
          </div>
        </div>
      </div>

      {/* Bottom Cinematic Reveal Button */}
      <div className="relative z-20 w-full max-w-sm mx-auto min-h-[88px] flex items-center justify-center">
        <AnimatePresence>
          {ready && !isOpening && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <button
                type="button"
                onClick={handleOpen}
                aria-label="Open Invitation"
                className={`touch-manipulation group w-full rounded-[2.75rem] border-2 border-[#C6A15B] bg-gradient-to-r from-[#7A1E34] via-[#8D243E] to-[#5C1628] px-7 py-4 sm:py-5 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_22px_52px_-16px_rgba(92,22,40,0.65)] ${
                  prefersReducedMotion ? "" : "animate-reveal-glow"
                }`}
              >
                <span className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.28em] text-[#FFF9F2]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F5D99F]" />
                  <span>{lang === "si" ? "ආරාධනාව විවෘත කරන්න" : "Open Invitation"}</span>
                  <Heart className="w-3.5 h-3.5 fill-current text-[#E8A0B5]" />
                </span>
                <span className="mx-auto my-2 block h-px w-14 bg-[#F5D99F]/70 group-hover:w-24 transition-all duration-300" />
                <span className="block text-[10px] font-medium uppercase tracking-[0.28em] text-[#F5D99F]">
                  {lang === "si" ? "සිනමාත්මක අත්දැකීම" : "Tap To Begin The Celebration"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Parting Royal Maroon Velvet Curtains */}
      {!prefersReducedMotion && (
        <>
          <div
            aria-hidden="true"
            className="animate-curtain-left pointer-events-none absolute inset-y-0 left-0 w-1/2 z-30 bg-[linear-gradient(90deg,#2C0813_0%,#5C1628_68%,#7A1E34_94%,#C6A15B_100%)] shadow-[12px_0_40px_rgba(44,8,19,0.5)]"
          />
          <div
            aria-hidden="true"
            className="animate-curtain-right pointer-events-none absolute inset-y-0 right-0 w-1/2 z-30 bg-[linear-gradient(270deg,#2C0813_0%,#5C1628_68%,#7A1E34_94%,#C6A15B_100%)] shadow-[-12px_0_40px_rgba(44,8,19,0.5)]"
          />
        </>
      )}

      {/* Golden Cinema Flash Transition on Open */}
      <AnimatePresence>
        {(flash || isOpening) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.92, 0] }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,#FFF9F2_0%,#F5D99F_45%,#C6A15B_100%)]"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
