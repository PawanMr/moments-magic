"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { TemplateType } from "@/types/database";

interface AnimatedCharacterProps {
  type: TemplateType;
  size?: "sm" | "md";
  primaryColor?: string;
  accentColor?: string;
  animationsEnabled?: boolean;
  className?: string;
}

export function AnimatedCharacter({
  type,
  size = "md",
  primaryColor = "#C68F91",
  accentColor = "#C5A46D",
  animationsEnabled = true,
  className = "",
}: AnimatedCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const active = animationsEnabled && !prefersReducedMotion;
  const dims =
    size === "sm"
      ? "w-16 h-14"
      : "w-40 h-28 sm:w-48 sm:h-32";

  // WEDDING & ENGAGEMENT: Cute couple leaning in for a sweet kiss with floating hearts
  if (type === "wedding" || type === "engagement") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {/* Soft floor shadow */}
          <ellipse cx="90" cy="106" rx="54" ry="6" fill={accentColor} fillOpacity="0.16" />

          {/* Floating Hearts rising when they kiss */}
          <motion.path
            d="M90 30 C90 25 83 23 81 28 C79 33 90 40 90 40 C90 40 101 33 99 28 C97 23 90 25 90 30 Z"
            fill={primaryColor}
            animate={
              active
                ? { y: [8, -14, -22], opacity: [0, 1, 0], scale: [0.6, 1.15, 0.85] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
            style={{ originX: "90px", originY: "32px" }}
          />
          <motion.path
            d="M104 20 C104 17 100 16 99 19 C98 22 104 26 104 26 C104 26 110 22 109 19 C108 16 104 17 104 20 Z"
            fill={accentColor}
            animate={
              active
                ? { y: [10, -10, -18], opacity: [0, 0.95, 0], scale: [0.5, 1, 0.7] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 3.2, delay: 0.5, ease: "easeInOut" }}
            style={{ originX: "104px", originY: "21px" }}
          />

          {/* Left Partner (Groom) leaning right to kiss */}
          <motion.g
            animate={active ? { x: [0, 7, 7, 0], rotate: [0, 5, 5, 0] } : undefined}
            transition={{
              repeat: Infinity,
              duration: 3.2,
              times: [0, 0.35, 0.65, 1],
              ease: "easeInOut",
            }}
            style={{ originX: "68px", originY: "102px" }}
          >
            {/* Suit */}
            <path d="M54 66 Q68 62 80 68 L82 103 L52 103 Z" fill="#352923" />
            <polygon points="63,66 71,66 67,79" fill="#FFFCF8" />
            {/* Bowtie */}
            <polygon points="63,66 67,68.5 63,71" fill={accentColor} />
            <polygon points="71,66 67,68.5 71,71" fill={accentColor} />
            {/* Head */}
            <circle cx="67" cy="48" r="15" fill="#F5D6C3" />
            {/* Hair */}
            <path d="M52 46 C52 33 78 31 82 44 C76 39 60 39 52 46 Z" fill="#352923" />
            {/* Happy closed eye */}
            <path
              d="M70 47 Q73.5 44.5 77 47"
              stroke="#352923"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Rosy cheek */}
            <circle cx="71" cy="52" r="2.8" fill={primaryColor} fillOpacity="0.55" />
            {/* Gentle arm around */}
            <path
              d="M74 74 Q84 78 88 74"
              stroke="#352923"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Right Partner (Bride) leaning left to kiss */}
          <motion.g
            animate={active ? { x: [0, -7, -7, 0], rotate: [0, -5, -5, 0] } : undefined}
            transition={{
              repeat: Infinity,
              duration: 3.2,
              times: [0, 0.35, 0.65, 1],
              ease: "easeInOut",
            }}
            style={{ originX: "112px", originY: "102px" }}
          >
            {/* Veil */}
            <path d="M114 34 Q134 48 130 84 Q118 76 112 52 Z" fill="#FFFCF8" fillOpacity="0.9" stroke="#E7D8CB" strokeWidth="1" />
            {/* Gown */}
            <path d="M98 68 Q112 64 124 68 L132 103 L92 103 Z" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.3" />
            {/* Bouquet */}
            <circle cx="96" cy="80" r="5" fill={primaryColor} />
            <circle cx="100" cy="77" r="3.5" fill="#F3CBD4" />
            {/* Head */}
            <circle cx="111" cy="49" r="14.5" fill="#F5D6C3" />
            {/* Hair bun & crown */}
            <path d="M97 47 C99 34 124 34 125 48 C119 41 104 41 97 47 Z" fill="#4A342B" />
            <circle cx="124" cy="41" r="5.5" fill="#4A342B" />
            <path d="M104 35 L108 31 L112 35" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
            {/* Happy closed eye */}
            <path
              d="M101 48 Q104.5 45.5 108 48"
              stroke="#352923"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Rosy cheek */}
            <circle cx="106" cy="53" r="2.8" fill={primaryColor} fillOpacity="0.65" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // ANNIVERSARY: Romantic couple swaying & sharing a sweet kiss with champagne & sparkles
  if (type === "anniversary") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          <ellipse cx="90" cy="106" rx="54" ry="6" fill={primaryColor} fillOpacity="0.16" />

          {/* Floating Heart */}
          <motion.path
            d="M90 26 C90 21 82 19 80 24 C78 30 90 38 90 38 C90 38 102 30 100 24 C98 19 90 21 90 26 Z"
            fill={primaryColor}
            animate={
              active
                ? { y: [6, -12, -18], opacity: [0, 1, 0], scale: [0.7, 1.15, 0.85] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 3.0, ease: "easeInOut" }}
            style={{ originX: "90px", originY: "28px" }}
          />
          <motion.path
            d="M42 26 L44 31 L49 33 L44 35 L42 40 L40 35 L35 33 L40 31 Z"
            fill={accentColor}
            animate={active ? { opacity: [0.3, 1, 0.3], scale: [0.8, 1.15, 0.8] } : undefined}
            transition={{ repeat: Infinity, duration: 2.2 }}
            style={{ originX: "42px", originY: "33px" }}
          />

          {/* Partner 1 leaning in */}
          <motion.g
            animate={active ? { x: [0, 6, 6, 0], rotate: [0, 4, 4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.0, times: [0, 0.35, 0.65, 1] }}
            style={{ originX: "68px", originY: "102px" }}
          >
            <path d="M54 67 Q68 63 80 68 L82 103 L52 103 Z" fill="#A66C72" />
            <circle cx="67" cy="49" r="14.5" fill="#F5D6C3" />
            <path d="M53 47 C53 34 78 32 81 45 C75 40 60 40 53 47 Z" fill="#352923" />
            <path d="M70 48 Q73.5 45.5 77 48" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="71" cy="53" r="2.8" fill={primaryColor} fillOpacity="0.6" />
          </motion.g>

          {/* Partner 2 leaning in */}
          <motion.g
            animate={active ? { x: [0, -6, -6, 0], rotate: [0, -4, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.0, times: [0, 0.35, 0.65, 1] }}
            style={{ originX: "112px", originY: "102px" }}
          >
            <path d="M98 68 Q112 64 124 68 L130 103 L94 103 Z" fill="#E8BFC3" stroke={accentColor} strokeWidth="1.2" />
            <circle cx="111" cy="50" r="14.5" fill="#F5D6C3" />
            <path d="M97 48 C99 35 124 35 125 49 C119 42 104 42 97 48 Z" fill="#4A342B" />
            <path d="M101 49 Q104.5 46.5 108 49" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="106" cy="54" r="2.8" fill={primaryColor} fillOpacity="0.7" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // BABY SHOWER: Parents-to-be smiling together with cute teddy bear on cloud
  if (type === "baby-shower") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {/* Soft pastel cloud */}
          <path
            d="M36 104 C24 104 17 97 19 88 C21 80 29 76 38 78 C45 69 58 67 68 74 C76 66 92 66 101 74 C111 69 125 73 130 82 C139 82 147 89 145 97 C144 102 138 104 130 104 Z"
            fill="#FFFCF8"
            stroke="#B8D8EB"
            strokeWidth="1.6"
          />
          {/* Floating heart */}
          <motion.path
            d="M90 24 C90 20 84 18 82 22 C80 26 90 33 90 33 C90 33 100 26 98 22 C96 18 90 20 90 24 Z"
            fill="#F3CBD4"
            animate={active ? { y: [0, -7, 0], scale: [1, 1.16, 1] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6 }}
            style={{ originX: "90px", originY: "25px" }}
          />
          {/* Left parent gently rocking */}
          <motion.g
            animate={active ? { rotate: [0, 3, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.0, ease: "easeInOut" }}
            style={{ originX: "62px", originY: "94px" }}
          >
            <path d="M48 64 Q62 60 74 65 L75 94 L47 94 Z" fill="#8DB8D6" />
            <circle cx="61" cy="47" r="13.5" fill="#F5D6C3" />
            <path d="M48 45 C48 33 72 32 74 44 C68 39 54 39 48 45 Z" fill="#352923" />
            <path d="M64 46 Q67 44 70 46" stroke="#352923" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="66" cy="51" r="2.3" fill="#F3CBD4" />
          </motion.g>
          {/* Right parent gently rocking */}
          <motion.g
            animate={active ? { rotate: [0, -3, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.0, ease: "easeInOut" }}
            style={{ originX: "114px", originY: "94px" }}
          >
            <path d="M100 65 Q114 60 126 65 L129 94 L98 94 Z" fill="#F3CBD4" />
            <circle cx="113" cy="48" r="13.5" fill="#F5D6C3" />
            <path d="M99 46 C101 34 126 34 127 47 C121 40 106 40 99 46 Z" fill="#4A342B" />
            <path d="M103 47 Q106 45 109 47" stroke="#352923" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="108" cy="52" r="2.3" fill={primaryColor} fillOpacity="0.65" />
          </motion.g>
          {/* Cute little teddy in the middle */}
          <motion.g
            animate={active ? { y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          >
            <circle cx="82" cy="64" r="4" fill="#D4B093" />
            <circle cx="96" cy="64" r="4" fill="#D4B093" />
            <ellipse cx="89" cy="84" rx="10" ry="9" fill="#DFBEA3" />
            <circle cx="89" cy="72" r="9.5" fill="#DFBEA3" />
            <circle cx="85.5" cy="71" r="1.2" fill="#352923" />
            <circle cx="92.5" cy="71" r="1.2" fill="#352923" />
            <ellipse cx="89" cy="74.5" rx="3.5" ry="2.5" fill="#F8ECE1" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // BIRTHDAY & CELEBRATIONS: Friends/Family cutting & feeding cake together!
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
        <ellipse cx="90" cy="106" rx="60" ry="6" fill={accentColor} fillOpacity="0.16" />

        {/* Left Person (Birthday Honoree) happily receiving cake */}
        <motion.g
          animate={active ? { y: [0, -3, 0] } : undefined}
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
        >
          {/* Party hat */}
          <polygon points="50,15 41,33 59,33" fill={accentColor} />
          <circle cx="50" cy="14" r="3" fill={primaryColor} />
          {/* Outfit */}
          <path d="M36 67 Q50 63 64 67 L66 102 L34 102 Z" fill={primaryColor} />
          {/* Head */}
          <circle cx="50" cy="48" r="14.5" fill="#F5D6C3" />
          <path d="M36 45 C37 33 63 33 64 45 C58 39 42 39 36 45 Z" fill="#4A342B" />
          {/* Happy smiling eyes */}
          <path d="M44 47 Q46.5 44.5 49 47" stroke="#352923" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M52 47 Q54.5 44.5 57 47" stroke="#352923" strokeWidth="1.5" strokeLinecap="round" />
          {/* Open happy mouth */}
          <path d="M47 53 Q50 57 53 53" stroke="#A66C72" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="42" cy="52" r="2.4" fill={primaryColor} fillOpacity="0.6" />
          <circle cx="58" cy="52" r="2.4" fill={primaryColor} fillOpacity="0.6" />
          {/* Clapping / cheering arm */}
          <motion.path
            d="M37 74 Q26 66 30 58"
            stroke="#F5D6C3"
            strokeWidth="4.5"
            strokeLinecap="round"
            animate={active ? { rotate: [0, 12, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 1.5 }}
            style={{ originX: "37px", originY: "74px" }}
          />
        </motion.g>

        {/* Center Birthday Cake on Stand */}
        <g>
          <rect x="76" y="94" width="28" height="4" rx="2" fill={accentColor} />
          <rect x="87" y="98" width="6" height="6" fill={accentColor} />
          <rect x="74" y="79" width="32" height="15" rx="4" fill="#F6EDE5" stroke={primaryColor} strokeWidth="1.3" />
          <path d="M74 84 Q80 88 85 84 Q90 88 95 84 Q100 88 106 84" stroke={primaryColor} strokeWidth="2" strokeLinecap="round" />
          {/* Lit Candle */}
          <rect x="89" y="69" width="2.8" height="10" rx="1" fill={accentColor} />
          <motion.ellipse
            cx="90.4"
            cy="65.5"
            rx="2.3"
            ry="3.8"
            fill="#F4B942"
            animate={active ? { scaleY: [1, 1.2, 0.95, 1.15, 1] } : undefined}
            transition={{ repeat: Infinity, duration: 1.2 }}
            style={{ originX: "90.4px", originY: "69px" }}
          />
        </g>

        {/* Right Person cutting & feeding a slice of cake to the left! */}
        <motion.g
          animate={active ? { x: [0, -6, -6, 0] } : undefined}
          transition={{ repeat: Infinity, duration: 2.8, times: [0, 0.4, 0.7, 1], ease: "easeInOut" }}
        >
          {/* Outfit */}
          <path d="M116 67 Q130 63 144 67 L146 102 L114 102 Z" fill="#352923" />
          {/* Head */}
          <circle cx="130" cy="48" r="14.5" fill="#F5D6C3" />
          <path d="M116 46 C117 34 143 34 144 46 C138 40 122 40 116 46 Z" fill="#352923" />
          <circle cx="125" cy="47" r="1.6" fill="#352923" />
          <circle cx="134" cy="47" r="1.6" fill="#352923" />
          <path d="M126 53 Q129.5 56 133 53" stroke="#8A5E4B" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="122" cy="52" r="2.3" fill={primaryColor} fillOpacity="0.55" />

          {/* Feeding arm + fork + cake slice */}
          <motion.g
            animate={active ? { x: [0, -26, -26, 0], y: [0, -14, -14, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8, times: [0, 0.4, 0.7, 1], ease: "easeInOut" }}
          >
            <path d="M117 75 L96 72" stroke="#F5D6C3" strokeWidth="4.2" strokeLinecap="round" />
            <line x1="96" y1="72" x2="84" y2="70" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
            {/* Mini cake slice */}
            <polygon points="84,65 76,71 84,72" fill="#F6EDE5" stroke={primaryColor} strokeWidth="1.2" />
          </motion.g>
        </motion.g>

        {/* Celebratory Sparkle */}
        <motion.path
          d="M90 22 L92 27 L97 29 L92 31 L90 36 L88 31 L83 29 L88 27 Z"
          fill={accentColor}
          animate={active ? { opacity: [0.35, 1, 0.35], scale: [0.85, 1.2, 0.85] } : undefined}
          transition={{ repeat: Infinity, duration: 2.0 }}
          style={{ originX: "90px", originY: "29px" }}
        />
      </svg>
    </div>
  );
}
