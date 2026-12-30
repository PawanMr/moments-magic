"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import type { Language } from "@/types/database";

interface KandyanWeddingOpenerProps {
  displayPerson: string;
  displayPartner?: string;
  accentColor: string;
  primaryColor: string;
  lang: Language;
  stage: "sealed" | "breaking" | "opening";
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
      viewBox="0 0 180 180"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 140 C34 92 78 44 162 12"
        stroke={goldColor}
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <ellipse cx="48" cy="72" rx="18" ry="7" transform="rotate(-35 48 72)" fill={roseColor} fillOpacity="0.22" />
      <ellipse cx="92" cy="36" rx="15" ry="6" transform="rotate(-22 92 36)" fill={goldColor} fillOpacity="0.2" />
      {/* Orchid blossoms */}
      {[
        { cx: 34, cy: 38, r: 17 },
        { cx: 66, cy: 26, r: 13 },
        { cx: 24, cy: 74, r: 13 },
        { cx: 108, cy: 18, r: 10 },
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

export function KandyanWeddingOpener({
  displayPerson,
  displayPartner,
  accentColor,
  primaryColor,
  lang,
  stage,
  onReveal,
}: KandyanWeddingOpenerProps) {
  const prefersReducedMotion = useReducedMotion();
  const active = !prefersReducedMotion;
  const isMovingCloser = stage === "breaking" || stage === "opening";

  return (
    <div className="relative z-10 min-h-[78vh] flex flex-col items-center justify-between px-4 py-10 sm:py-14 overflow-hidden bg-gradient-to-b from-[#FAF1EF] via-[#FFFCF8] to-[#F7EAE7]">
      {/* Top Floral Orchid Corners */}
      <BlushOrchidCluster
        roseColor={primaryColor}
        goldColor={accentColor}
        className="absolute top-0 left-0 w-36 h-36 sm:w-52 sm:h-52 opacity-90"
      />
      <BlushOrchidCluster
        roseColor={primaryColor}
        goldColor={accentColor}
        className="absolute top-0 right-0 w-36 h-36 sm:w-52 sm:h-52 -scale-x-100 opacity-90"
      />

      {/* Top Tag */}
      <motion.div
        animate={{ opacity: stage === "opening" ? 0 : 1, y: stage === "opening" ? -10 : 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 text-center space-y-2 pt-2"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8]/90 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A66C72] shadow-sm">
          <Sparkles className="w-3 h-3 text-[#C5A46D]" />
          {lang === "si" ? "මංගල ආරාධනාව" : "Wedding Invitation"}
        </span>
        <p className="font-serif-luxury italic text-xl sm:text-2xl text-[#352923]">
          {displayPerson}
          {displayPartner ? ` & ${displayPartner}` : ""}
        </p>
      </motion.div>

      {/* Center Stage: Kandyan Nilame & Osariya Bride Walking Together */}
      <div className="relative z-10 w-full max-w-md mx-auto my-6">
        {/* Soft blush floor shadow */}
        <div
          className="absolute left-12 right-12 bottom-3 h-5 rounded-full bg-[#C68F91]/20 blur-md"
          aria-hidden="true"
        />

        <svg viewBox="0 0 320 200" className="w-full h-auto" fill="none">
          <defs>
            <radialGradient id="kandyanSkin3d" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFE5D4" />
              <stop offset="65%" stopColor="#EDBFA3" />
              <stop offset="100%" stopColor="#CF9676" />
            </radialGradient>
            <radialGradient id="kandyanHair3d" cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#5C443A" />
              <stop offset="70%" stopColor="#352923" />
              <stop offset="100%" stopColor="#1B120F" />
            </radialGradient>
            <radialGradient id="kandyanGold3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#F8E7BF" />
              <stop offset="55%" stopColor={accentColor} />
              <stop offset="100%" stopColor="#8E6C33" />
            </radialGradient>
            <linearGradient id="kandyanIvory3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F8EFE6" />
              <stop offset="100%" stopColor="#DFCCB9" />
            </linearGradient>
            <filter id="kandyanShadow" x="-15%" y="-15%" width="130%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#352923" floodOpacity="0.18" />
            </filter>
          </defs>
          {/* Floating Heart when they meet */}
          <motion.path
            d="M160 54 C160 47 150 44 147 51 C144 59 160 69 160 69 C160 69 176 59 173 51 C170 44 160 47 160 54 Z"
            fill={primaryColor}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={
              isMovingCloser && active
                ? { opacity: [0, 1, 1], y: [8, -12, -22], scale: [0.6, 1.2, 1] }
                : active
                  ? { opacity: [0.25, 0.85, 0.25], y: [0, -6, 0], scale: [0.9, 1.05, 0.9] }
                  : { opacity: 0.7 }
            }
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            style={{ originX: "160px", originY: "56px" }}
          />

          {/* LEFT: Kandyan Nilame Groom walking right */}
          <motion.g
            filter="url(#kandyanShadow)"
            initial={active ? { x: -45, opacity: 0 } : false}
            animate={
              isMovingCloser
                ? { x: 26, y: [0, -3, 0], opacity: 1 }
                : active
                  ? { x: 0, y: [0, -4, 0], opacity: 1 }
                  : { x: 0, opacity: 1 }
            }
            transition={{
              x: { duration: isMovingCloser ? 0.75 : 1.1, ease: [0.22, 1, 0.36, 1] },
              y: { repeat: Infinity, duration: 1.5, ease: "easeInOut" },
            }}
          >
            {/* Walking legs */}
            <path d="M84 158 L78 182" stroke="#352923" strokeWidth="5" strokeLinecap="round" />
            <path d="M98 158 L106 182" stroke="#352923" strokeWidth="5" strokeLinecap="round" />
            {/* Traditional Nilame Mul Anduma Jacket & Kasavu Wrap */}
            <path d="M74 128 Q92 122 110 128 L116 164 Q92 168 68 164 Z" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.4" />
            <path d="M76 96 Q92 92 108 96 L112 130 L72 130 Z" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.5" />
            {/* Gold Nilame Collar & Necklace */}
            <path d="M80 96 Q92 108 104 96" stroke={accentColor} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M83 103 Q92 114 101 103" stroke="#A66C72" strokeWidth="1.8" strokeLinecap="round" />
            {/* Gold Sash */}
            <rect x="74" y="126" width="36" height="6" rx="2" fill={accentColor} />
            {/* Head */}
            <circle cx="92" cy="76" r="15.5" fill="url(#kandyanSkin3d)" />
            {/* Traditional Kandyan Crown (Thorappuwa) */}
            <path d="M76 70 Q92 52 108 70 Z" fill="url(#kandyanGold3d)" stroke="#9B7436" strokeWidth="1.2" />
            <circle cx="92" cy="54" r="3.5" fill="#A66C72" />
            {/* Face */}
            <circle cx="96" cy="75" r="1.8" fill="#352923" />
            <circle cx="96.6" cy="74.4" r="0.6" fill="#FFFFFF" />
            <path d="M91 82 Q95 85 99 82" stroke="#8A5E4B" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="98" cy="79" r="2.5" fill={primaryColor} fillOpacity="0.45" />
            {/* Outstretched Hand toward bride */}
            <path d="M107 108 L128 114" stroke="#FFFCF8" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="130" cy="114" r="3.5" fill="#E9C3AC" />
          </motion.g>

          {/* RIGHT: Sri Lankan Osariya Bride walking left */}
          <motion.g
            filter="url(#kandyanShadow)"
            initial={active ? { x: 45, opacity: 0 } : false}
            animate={
              isMovingCloser
                ? { x: -26, y: [0, -3, 0], opacity: 1 }
                : active
                  ? { x: 0, y: [0, -4, 0], opacity: 1 }
                  : { x: 0, opacity: 1 }
            }
            transition={{
              x: { duration: isMovingCloser ? 0.75 : 1.1, ease: [0.22, 1, 0.36, 1] },
              y: { repeat: Infinity, duration: 1.5, delay: 0.25, ease: "easeInOut" },
            }}
          >
            {/* Osariya Saree Skirt & Gold Border */}
            <path d="M214 128 Q230 124 244 130 L254 176 Q228 182 206 176 Z" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.4" />
            <path d="M207 172 Q230 177 253 172" stroke={accentColor} strokeWidth="2.5" />
            {/* Osariya Blouse & Fall (Pota) */}
            <path d="M214 98 Q228 94 242 98 L244 128 L212 128 Z" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.3" />
            <path d="M238 98 L214 132 L224 134 L244 102 Z" fill="#F8E7EA" stroke={accentColor} strokeWidth="1" />
            {/* Head */}
            <circle cx="228" cy="77" r="15" fill="url(#kandyanSkin3d)" />
            {/* Hair & Jasmine Konde */}
            <path d="M213 75 C215 61 241 61 243 75 C236 68 220 68 213 75 Z" fill="url(#kandyanHair3d)" />
            <circle cx="242" cy="72" r="6" fill="url(#kandyanHair3d)" />
            <circle cx="242" cy="72" r="4" fill="#FFFCF8" stroke={accentColor} strokeWidth="0.8" />
            {/* Nalalpata Headpiece */}
            <circle cx="225" cy="65" r="2.2" fill="url(#kandyanGold3d)" />
            {/* Face */}
            <circle cx="223" cy="76" r="1.8" fill="#352923" />
            <circle cx="223.6" cy="75.4" r="0.6" fill="#FFFFFF" />
            <path d="M220 82 Q223.5 85 227 82" stroke="#8A5E4B" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="221" cy="80" r="2.5" fill={primaryColor} fillOpacity="0.55" />
            {/* Bouquet in hand */}
            <path d="M214 108 L194 114" stroke="#E9C3AC" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="191" cy="112" r="7" fill="#F7D6DB" />
            <circle cx="187" cy="109" r="4.5" fill="#FFFCF8" />
            <circle cx="194" cy="108" r="4" fill={primaryColor} fillOpacity="0.8" />
          </motion.g>
        </svg>
      </div>

      {/* Bottom Glassmorphic "OPEN INVITATION - TAP TO REVEAL" Pill */}
      <motion.div
        animate={{ opacity: stage === "opening" ? 0 : 1, y: stage === "opening" ? 12 : 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-xs mx-auto"
      >
        <button
          type="button"
          onClick={onReveal}
          aria-label="Open Invitation"
          className="touch-manipulation w-full rounded-[2rem] border border-[#E7D8CB] bg-[#FFFCF8]/85 backdrop-blur-md px-6 py-5 shadow-[0_18px_45px_-18px_rgba(166,108,114,0.35)] hover:border-[#C5A46D] hover:-translate-y-0.5 transition-all"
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
    </div>
  );
}
