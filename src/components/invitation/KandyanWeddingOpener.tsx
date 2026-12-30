"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Music, Pause, Play, Sparkles } from "lucide-react";
import type { Language } from "@/types/database";

interface KandyanWeddingOpenerProps {
  displayTitle: string;
  displayPerson: string;
  displayPartner?: string;
  accentColor: string;
  primaryColor: string;
  lang: Language;
  stage: "sealed" | "breaking" | "opening";
  hasMusic?: boolean;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  onReveal: () => void;
}

const FLOATING_PETALS = [
  { left: "8%", top: "24%", delay: 0, dur: 6.2, size: "w-4 h-4 sm:w-5 sm:h-5" },
  { left: "88%", top: "22%", delay: 0.6, dur: 5.8, size: "w-3.5 h-3.5 sm:w-4 sm:h-4" },
  { left: "16%", top: "56%", delay: 1.1, dur: 6.8, size: "w-3.5 h-3.5 sm:w-4 sm:h-4" },
  { left: "82%", top: "58%", delay: 0.4, dur: 6.0, size: "w-4 h-4 sm:w-5 sm:h-5" },
  { left: "30%", top: "14%", delay: 1.5, dur: 5.6, size: "w-3 h-3 sm:w-4 sm:h-4" },
  { left: "70%", top: "16%", delay: 0.9, dur: 6.4, size: "w-3 h-3 sm:w-4 sm:h-4" },
];

export function KandyanWeddingOpener({
  displayTitle,
  displayPerson,
  displayPartner,
  accentColor,
  primaryColor,
  lang,
  stage,
  hasMusic = false,
  musicPlaying = false,
  onToggleMusic,
  onReveal,
}: KandyanWeddingOpenerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [met, setMet] = useState(Boolean(prefersReducedMotion));
  const [btnPressed, setBtnPressed] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setMet(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setMet(true);
    }, 2550);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const isEnvelopeOpening = stage === "breaking" || stage === "opening";

  const handleOpenClick = () => {
    setBtnPressed(true);
    // Start music only on explicit user interaction if available and paused
    if (hasMusic && onToggleMusic && !musicPlaying) {
      onToggleMusic();
    }
    window.setTimeout(() => {
      onReveal();
    }, 160);
  };

  return (
    <div className="relative z-10 min-h-[calc(100svh-104px)] sm:min-h-[calc(100svh-60px)] w-full flex flex-col items-center justify-between px-4 pt-8 pb-5 sm:pt-12 sm:pb-7 overflow-hidden bg-gradient-to-b from-[#FFFCF8] via-[#FAF3F0] to-[#EFE7E6]">
      {/* Watercolor Blush-Pink Orchid Floral Corners */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/wedding/watercolor-orchid-corner.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-0 w-36 sm:w-56 md:w-64 opacity-95"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/wedding/watercolor-orchid-corner.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 right-0 w-36 sm:w-56 md:w-64 -scale-x-100 opacity-95"
      />

      {/* Soft Floating Rose Petals */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_PETALS.map((p, idx) => (
            <motion.div
              key={idx}
              animate={{
                y: [0, 22, 0],
                x: [0, idx % 2 === 0 ? 12 : -12, 0],
                rotate: [0, idx % 2 === 0 ? 28 : -28, 0],
                opacity: [0.22, 0.65, 0.22],
              }}
              transition={{ repeat: Infinity, duration: p.dur, delay: p.delay, ease: "easeInOut" }}
              style={{ left: p.left, top: p.top }}
              className="absolute"
            >
              <svg viewBox="0 0 20 20" className={p.size} fill="none">
                <path
                  d="M10 2 C15 6 16 14 10 18 C4 14 5 6 10 2 Z"
                  fill={idx % 2 === 0 ? "#E6B8BC" : "#DFC9A4"}
                  fillOpacity="0.72"
                />
              </svg>
            </motion.div>
          ))}
        </div>
      )}

      {/* Top Airy Couple Monogram & Title */}
      <div className="relative z-10 text-center space-y-2 max-w-md mx-auto">
        <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A66C72]">
          {displayTitle || (lang === "si" ? "මංගල ආරාධනාව" : "The Wedding Celebration Of")}
        </p>
        <h1 className="font-serif-luxury italic text-3xl sm:text-4xl text-[#352923] tracking-tight">
          {displayPerson}
          {displayPartner ? (
            <>
              <span className="mx-2 not-italic text-2xl sm:text-3xl" style={{ color: accentColor }}>
                &amp;
              </span>
              {displayPartner}
            </>
          ) : null}
        </h1>

        {hasMusic && onToggleMusic && (
          <div className="pt-1.5">
            <button
              type="button"
              onClick={onToggleMusic}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8]/85 backdrop-blur-sm px-3.5 py-1 text-[11px] font-semibold text-[#352923] hover:border-[#C5A46D] transition-colors shadow-sm"
              aria-label={musicPlaying ? "Pause wedding music" : "Play wedding music"}
            >
              {musicPlaying ? (
                <>
                  <Pause className="w-3 h-3 text-[#A66C72]" />
                  <span>{lang === "si" ? "සංගීතය නවතන්න" : "Pause Music"}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#C5A46D]" />
                  <Music className="w-3 h-3 text-[#A66C72]" />
                  <span>{lang === "si" ? "සංගීතය වාදනය" : "Play Music"}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Center Walking Stage: Separate Watercolor Groom & Bride Facing Each Other */}
      <div className="relative z-10 w-full max-w-2xl mx-auto my-auto pt-2 pb-1 flex flex-col items-center justify-end">
        <div className="relative w-full min-h-[220px] sm:min-h-[290px] flex items-end justify-center">
          {/* Subtle floor contact blush shadow */}
          <div
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-1 w-64 sm:w-96 h-5 rounded-full bg-[#B98D8F]/20 blur-md"
            aria-hidden="true"
          />

          {/* Romantic Sparkle Burst when Groom & Bride Meet */}
          {met && (
            <div
              className={`pointer-events-none absolute top-4 sm:top-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center ${
                prefersReducedMotion ? "" : "animate-sparkle-pop"
              }`}
              aria-hidden="true"
            >
              <div className="relative flex items-center justify-center">
                <Sparkles className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: accentColor }} />
                <Heart
                  className="w-4 h-4 fill-current absolute -top-2 -right-3"
                  style={{ color: primaryColor }}
                />
                <Sparkles
                  className="w-4 h-4 absolute -bottom-1 -left-4 opacity-80"
                  style={{ color: primaryColor }}
                />
              </div>
            </div>
          )}

          {/* Groom & Bride Separate Character Layers */}
          <div className="relative flex items-end justify-center gap-0 sm:gap-2">
            {/* GROOM: Bottom-left walking right with CSS keyframe animation */}
            <div
              className={`relative ${
                prefersReducedMotion ? "" : "animate-groom-walk"
              }`}
            >
              <div
                className={`relative origin-bottom ${
                  prefersReducedMotion
                    ? ""
                    : met
                      ? "animate-meet-left"
                      : "animate-stride-left"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wedding/kandyan-groom-walk.png"
                  alt="Sri Lankan Kandyan Groom walking toward the bride"
                  className="w-36 h-48 sm:w-48 sm:h-64 md:w-56 md:h-72 object-contain object-bottom select-none drop-shadow-[0_14px_22px_rgba(53,41,35,0.14)]"
                />
              </div>
            </div>

            {/* BRIDE: Bottom-right walking left facing the groom with subtle dress sway */}
            <div
              className={`relative ${
                prefersReducedMotion ? "" : "animate-bride-walk"
              }`}
            >
              <div
                className={`relative origin-bottom ${
                  prefersReducedMotion
                    ? ""
                    : met
                      ? "animate-meet-right"
                      : "animate-stride-right"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wedding/kandyan-bride-walk.png"
                  alt="Sri Lankan Kandyan Bride walking toward the groom"
                  className="w-40 h-48 sm:w-56 sm:h-64 md:w-64 md:h-72 object-contain object-bottom select-none drop-shadow-[0_14px_22px_rgba(53,41,35,0.14)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Frosted Glass Pill Button matching reference aesthetic */}
      <div className="relative z-20 w-full max-w-sm mx-auto min-h-[88px] flex items-center justify-center pt-1">
        <AnimatePresence>
          {met && !isEnvelopeOpening && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: btnPressed ? 0.95 : 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <button
                type="button"
                onClick={handleOpenClick}
                aria-label="Open Invitation"
                className={`touch-manipulation group w-full rounded-[2.5rem] border border-[#FFFCF8]/90 bg-[#FBF7F4]/85 backdrop-blur-md px-7 py-4 sm:py-5 hover:bg-[#FFFCF8]/95 hover:-translate-y-0.5 active:scale-[0.98] transition-all shadow-[0_18px_45px_-20px_rgba(118,90,82,0.3)] ${
                  prefersReducedMotion ? "" : "animate-reveal-glow"
                }`}
              >
                <span className="block text-sm sm:text-[15px] font-semibold uppercase tracking-[0.32em] text-[#8E3A47]">
                  {lang === "si" ? "ආරාධනාව විවෘත කරන්න" : "OPEN INVITATION"}
                </span>
                <span className="mx-auto my-2 block h-px w-10 bg-[#C5A46D]/60 group-hover:w-16 transition-all duration-300" />
                <span className="block text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#6E5C53]">
                  {lang === "si" ? "බැලීමට ස්පර්ශ කරන්න" : "TAP TO REVEAL"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Cream & Gold Envelope Opening Transition Overlay */}
      <AnimatePresence>
        {isEnvelopeOpening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#FAF1EF]/88 backdrop-blur-sm p-6"
            aria-hidden="true"
          >
            <motion.div
              initial={{ scale: 0.88, y: 24 }}
              animate={{ scale: 1.05, y: -10 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-sm h-56 rounded-2xl border border-[#DFCCB9] bg-gradient-to-b from-[#FFFCF8] to-[#F3E6DC] shadow-2xl overflow-hidden flex items-center justify-center"
            >
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: 175 }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "top center" }}
                className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#FFFFFF] to-[#F4E9E0] border-b border-[#DFCCB9]"
              />
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: -24, opacity: 1 }}
                transition={{ delay: 0.18, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-4/5 rounded-xl border border-[#C5A46D]/60 bg-[#FFFCF8] p-4 text-center shadow-md"
              >
                <p className="font-serif-luxury italic text-lg text-[#352923]">
                  {displayPerson}
                  {displayPartner ? ` & ${displayPartner}` : ""}
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#A66C72] mt-1">
                  {lang === "si" ? "ආරාධනාව විවෘත වෙමින්..." : "Unveiling Invitation..."}
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
