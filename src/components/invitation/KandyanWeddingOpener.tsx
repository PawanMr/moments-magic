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

function BlushOrchidCluster({
  roseColor,
  goldColor,
  className = "",
}: {
  roseColor: string;
  goldColor: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 156 C38 100 88 46 184 12"
        stroke={goldColor}
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <ellipse
        cx="54"
        cy="82"
        rx="20"
        ry="7.5"
        transform="rotate(-35 54 82)"
        fill={roseColor}
        fillOpacity="0.2"
      />
      <ellipse
        cx="104"
        cy="42"
        rx="16"
        ry="6.5"
        transform="rotate(-22 104 42)"
        fill={goldColor}
        fillOpacity="0.2"
      />
      {[
        { cx: 38, cy: 42, r: 19 },
        { cx: 74, cy: 28, r: 14 },
        { cx: 26, cy: 82, r: 14 },
        { cx: 120, cy: 20, r: 11 },
      ].map((b, i) => (
        <g key={i}>
          <circle cx={b.cx - b.r * 0.4} cy={b.cy} r={b.r * 0.55} fill="#F7D6DB" fillOpacity="0.92" />
          <circle cx={b.cx + b.r * 0.4} cy={b.cy} r={b.r * 0.55} fill="#F4C5CE" fillOpacity="0.9" />
          <circle cx={b.cx} cy={b.cy - b.r * 0.35} r={b.r * 0.5} fill="#FFFCF8" fillOpacity="0.9" />
          <circle cx={b.cx} cy={b.cy + b.r * 0.35} r={b.r * 0.5} fill={roseColor} fillOpacity="0.45" />
          <circle cx={b.cx} cy={b.cy} r={b.r * 0.22} fill={goldColor} fillOpacity="0.85" />
        </g>
      ))}
    </svg>
  );
}

const FLOATING_PARTICLES = [
  { left: "14%", top: "24%", delay: 0, dur: 4.4 },
  { left: "84%", top: "26%", delay: 0.6, dur: 4.9 },
  { left: "22%", top: "68%", delay: 1.1, dur: 5.2 },
  { left: "78%", top: "70%", delay: 0.4, dur: 4.7 },
  { left: "50%", top: "18%", delay: 0.8, dur: 5.4 },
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

  useEffect(() => {
    if (prefersReducedMotion) {
      setMet(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setMet(true);
    }, 2150);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const isEnvelopeOpening = stage === "breaking" || stage === "opening";

  return (
    <div className="relative z-10 min-h-[82vh] w-full flex flex-col items-center justify-between px-4 py-10 sm:py-14 overflow-x-hidden overflow-y-hidden bg-gradient-to-b from-[#FFFCF8] via-[#FAF2EE] to-[#F7EAE7]">
      {/* Top Pink Floral Corner Botanicals */}
      <BlushOrchidCluster
        roseColor={primaryColor}
        goldColor={accentColor}
        className="absolute top-0 left-0 w-36 h-36 sm:w-56 sm:h-56 opacity-90"
      />
      <BlushOrchidCluster
        roseColor={primaryColor}
        goldColor={accentColor}
        className="absolute top-0 right-0 w-36 h-36 sm:w-56 sm:h-56 -scale-x-100 opacity-90"
      />

      {/* Floating Decorative Particles after meeting */}
      {met && !prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_PARTICLES.map((p, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{
                y: [0, -16, 0],
                opacity: [0.25, 0.72, 0.25],
                scale: [0.85, 1.15, 0.85],
              }}
              transition={{ repeat: Infinity, duration: p.dur, delay: p.delay, ease: "easeInOut" }}
              style={{
                left: p.left,
                top: p.top,
                color: idx % 2 === 0 ? primaryColor : accentColor,
              }}
              className="absolute"
            >
              {idx % 2 === 0 ? (
                <Heart className="w-4 h-4 fill-current" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Top Couple Header */}
      <div className="relative z-10 text-center space-y-2 pt-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8]/90 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A66C72] shadow-sm">
          <Sparkles className="w-3 h-3 text-[#C5A46D]" />
          {displayTitle || (lang === "si" ? "මංගල ආරාධනාව" : "Wedding Invitation")}
        </span>
        <h1 className="font-serif-luxury italic text-2xl sm:text-3xl text-[#352923]">
          {displayPerson}
          {displayPartner ? ` & ${displayPartner}` : ""}
        </h1>

        {hasMusic && onToggleMusic && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onToggleMusic}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8]/90 px-3.5 py-1 text-[11px] font-semibold text-[#352923] hover:border-[#C5A46D] transition-colors"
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

      {/* Center Stage: Walking Kandyan Groom & Bride */}
      <div className="relative z-10 w-full max-w-md mx-auto my-6 min-h-[210px] sm:min-h-[245px] flex items-end justify-center">
        {/* Soft blush floor shadow */}
        <div
          className="pointer-events-none absolute left-10 right-10 bottom-1 h-5 rounded-full bg-[#C68F91]/25 blur-md"
          aria-hidden="true"
        />

        {/* Romantic Heart appearing once they meet */}
        {met && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.4, y: 12 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: [0.6, 1, 0.75], scale: [0.95, 1.15, 1], y: [0, -8, 0] }
            }
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20"
            style={{ color: primaryColor }}
            aria-hidden="true"
          >
            <Heart className="w-7 h-7 fill-current drop-shadow-sm" />
          </motion.div>
        )}

        <div className="relative flex items-end justify-center gap-0 sm:gap-1">
          {/* Groom walking from left */}
          <div className={prefersReducedMotion ? "" : "animate-groom-walk"}>
            <div
              className={
                prefersReducedMotion
                  ? ""
                  : met
                    ? "animate-meet-left"
                    : "animate-walk-bob"
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/kandyan-groom.svg"
                alt="Traditional Sri Lankan Kandyan Groom"
                className="w-32 h-40 sm:w-40 sm:h-48 object-contain select-none"
              />
            </div>
          </div>

          {/* Bride walking from right */}
          <div className={prefersReducedMotion ? "" : "animate-bride-walk"}>
            <div
              className={
                prefersReducedMotion
                  ? ""
                  : met
                    ? "animate-meet-right"
                    : "animate-walk-bob"
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/kandyan-bride.svg"
                alt="Traditional Sri Lankan Kandyan Bride"
                className="w-32 h-40 sm:w-40 sm:h-48 object-contain select-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Reveal: Appears after Groom & Bride meet */}
      <div className="relative z-20 w-full max-w-xs mx-auto min-h-[104px] flex items-center justify-center">
        <AnimatePresence>
          {met && !isEnvelopeOpening && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <button
                type="button"
                onClick={onReveal}
                aria-label="Open Invitation"
                className={`touch-manipulation w-full rounded-[2rem] border border-[#E7D8CB] bg-[#FFFCF8]/90 backdrop-blur-md px-6 py-5 hover:border-[#C5A46D] hover:-translate-y-0.5 transition-all ${
                  prefersReducedMotion ? "" : "animate-reveal-glow"
                }`}
              >
                <span className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.28em] text-[#A66C72]">
                  <Heart className="w-3.5 h-3.5 fill-current text-[#C68F91]" />
                  <span>{lang === "si" ? "ආරාධනාව විවෘත කරන්න" : "Open Invitation"}</span>
                </span>
                <span className="mt-1.5 block text-[10px] uppercase tracking-[0.22em] text-[#76645B]">
                  {lang === "si" ? "බැලීමට ස්පර්ශ කරන්න" : "Tap to Reveal"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Envelope Opening Transition Overlay when OPEN INVITATION is clicked */}
      <AnimatePresence>
        {isEnvelopeOpening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#FAF1EF]/85 backdrop-blur-sm p-6"
            aria-hidden="true"
          >
            <motion.div
              initial={{ scale: 0.88, y: 24 }}
              animate={{ scale: 1.04, y: -10 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-sm h-56 rounded-2xl border border-[#DFCCB9] bg-gradient-to-b from-[#FFFCF8] to-[#F3E6DC] shadow-2xl overflow-hidden flex items-center justify-center"
            >
              {/* Lifting Envelope Flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: 175 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "top center" }}
                className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#FFFFFF] to-[#F4E9E0] border-b border-[#DFCCB9]"
              />
              {/* Rising Invitation Card */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: -26, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-4/5 rounded-xl border border-[#C5A46D]/60 bg-[#FFFCF8] p-4 text-center shadow-md"
              >
                <p className="font-serif-luxury italic text-lg text-[#352923]">
                  {displayPerson}
                  {displayPartner ? ` & ${displayPartner}` : ""}
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A66C72] mt-1">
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
