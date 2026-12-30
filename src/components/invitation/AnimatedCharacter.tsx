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
  const dims = size === "sm" ? "w-14 h-14" : "w-24 h-24 sm:w-28 sm:h-28";

  const floatAnim = active
    ? { y: [0, -5, 0], rotate: [0, 1.5, -1.5, 0] }
    : undefined;
  const floatTransition = {
    repeat: Infinity,
    duration: 3.4,
    ease: "easeInOut" as const,
  };

  const waveAnim = active ? { rotate: [0, 16, -6, 16, 0] } : undefined;
  const waveTransition = {
    repeat: Infinity,
    duration: 2.2,
    ease: "easeInOut" as const,
  };

  const blinkAnim = active ? { scaleY: [1, 1, 0.12, 1, 1] } : undefined;
  const blinkTransition = {
    repeat: Infinity,
    duration: 3.8,
    times: [0, 0.46, 0.5, 0.54, 1],
  };

  if (type === "wedding" || type === "engagement") {
    return (
      <motion.div
        animate={floatAnim}
        transition={floatTransition}
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
          {/* Golden branch */}
          <path
            d="M16 90 Q60 78 104 88"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Left lovebird */}
          <motion.g
            animate={active ? { rotate: [0, 4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            style={{ originX: "44px", originY: "78px" }}
          >
            <ellipse cx="44" cy="68" rx="14" ry="12" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.5" />
            <circle cx="48" cy="54" r="9.5" fill="#FFFCF8" stroke={accentColor} strokeWidth="1.5" />
            <motion.circle
              cx="51"
              cy="52.5"
              r="1.5"
              fill="#352923"
              animate={blinkAnim}
              transition={blinkTransition}
              style={{ originY: "52.5px" }}
            />
            <polygon points="57,54 63,56 57,58" fill={accentColor} />
            <path d="M32 68 Q22 76 28 80 Z" fill={primaryColor} fillOpacity="0.65" />
          </motion.g>

          {/* Right lovebird */}
          <motion.g
            animate={active ? { rotate: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            style={{ originX: "76px", originY: "78px" }}
          >
            <ellipse cx="76" cy="68" rx="14" ry="12" fill="#F8E7EA" stroke={primaryColor} strokeWidth="1.5" />
            <circle cx="72" cy="54" r="9.5" fill="#F8E7EA" stroke={primaryColor} strokeWidth="1.5" />
            <motion.circle
              cx="69"
              cy="52.5"
              r="1.5"
              fill="#352923"
              animate={blinkAnim}
              transition={blinkTransition}
              style={{ originY: "52.5px" }}
            />
            <polygon points="63,54 57,56 63,58" fill={accentColor} />
            <path d="M88 68 Q98 76 92 80 Z" fill={primaryColor} fillOpacity="0.8" />
          </motion.g>

          {/* Pulsing heart above */}
          <motion.path
            d="M60 32 C60 27 53 25 51 30 C49 35 60 42 60 42 C60 42 71 35 69 30 C67 25 60 27 60 32 Z"
            fill={primaryColor}
            animate={active ? { scale: [1, 1.18, 1], y: [0, -3, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            style={{ originX: "60px", originY: "34px" }}
          />
        </svg>
      </motion.div>
    );
  }

  if (type === "anniversary") {
    return (
      <motion.div
        animate={floatAnim}
        transition={floatTransition}
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
          {/* Cute couple bear / bunny duo holding a heart */}
          <circle cx="42" cy="56" r="16" fill="#E6C6AE" />
          <circle cx="32" cy="43" r="6" fill="#D4B093" />
          <circle cx="52" cy="43" r="6" fill="#D4B093" />
          <motion.circle
            cx="37"
            cy="55"
            r="1.8"
            fill="#352923"
            animate={blinkAnim}
            transition={blinkTransition}
            style={{ originY: "55px" }}
          />
          <motion.circle
            cx="47"
            cy="55"
            r="1.8"
            fill="#352923"
            animate={blinkAnim}
            transition={blinkTransition}
            style={{ originY: "55px" }}
          />
          <ellipse cx="42" cy="60" rx="4.5" ry="3.2" fill="#FFF7F0" />
          <circle cx="42" cy="59" r="1.4" fill="#7D4E42" />

          <circle cx="78" cy="56" r="16" fill="#F4D8DC" />
          <circle cx="68" cy="43" r="6" fill="#E3B9C0" />
          <circle cx="88" cy="43" r="6" fill="#E3B9C0" />
          <motion.circle
            cx="73"
            cy="55"
            r="1.8"
            fill="#352923"
            animate={blinkAnim}
            transition={blinkTransition}
            style={{ originY: "55px" }}
          />
          <motion.circle
            cx="83"
            cy="55"
            r="1.8"
            fill="#352923"
            animate={blinkAnim}
            transition={blinkTransition}
            style={{ originY: "55px" }}
          />
          <ellipse cx="78" cy="60" rx="4.5" ry="3.2" fill="#FFFCF8" />
          <circle cx="78" cy="59" r="1.4" fill="#A66C72" />

          {/* Bodies */}
          <ellipse cx="42" cy="84" rx="14" ry="14" fill="#D4B093" />
          <ellipse cx="78" cy="84" rx="14" ry="14" fill="#E3B9C0" />

          {/* Shared pulsing heart */}
          <motion.path
            d="M60 72 C60 66 51 64 49 70 C47 76 60 85 60 85 C60 85 73 76 71 70 C69 64 60 66 60 72 Z"
            fill={primaryColor}
            stroke="#FFFCF8"
            strokeWidth="1.5"
            animate={active ? { scale: [1, 1.15, 1] } : undefined}
            transition={{ repeat: Infinity, duration: 1.7, ease: "easeInOut" }}
            style={{ originX: "60px", originY: "75px" }}
          />
          {/* Sparkle */}
          <motion.path
            d="M60 22 L62 27 L67 29 L62 31 L60 36 L58 31 L53 29 L58 27 Z"
            fill={accentColor}
            animate={active ? { opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] } : undefined}
            transition={{ repeat: Infinity, duration: 2.4 }}
            style={{ originX: "60px", originY: "29px" }}
          />
        </svg>
      </motion.div>
    );
  }

  if (type === "baby-shower") {
    return (
      <motion.div
        animate={floatAnim}
        transition={floatTransition}
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
          {/* Cloud */}
          <path
            d="M24 92 C16 92 11 86 13 79 C14 72 21 69 27 71 C32 63 43 61 51 67 C58 60 71 60 78 67 C86 63 97 66 101 73 C108 73 114 78 113 85 C112 90 107 92 100 92 Z"
            fill="#FFFCF8"
            stroke="#B8D8EB"
            strokeWidth="1.6"
          />
          {/* Teddy Bear */}
          <circle cx="46" cy="34" r="7" fill="#D4B093" />
          <circle cx="74" cy="34" r="7" fill="#D4B093" />
          <circle cx="46" cy="34" r="3.8" fill="#F3CBD4" />
          <circle cx="74" cy="34" r="3.8" fill="#F3CBD4" />
          <ellipse cx="60" cy="68" rx="16" ry="14" fill="#DFBEA3" />
          <ellipse cx="60" cy="69" rx="9" ry="8" fill="#F8ECE1" />
          {/* Waving Paw */}
          <motion.ellipse
            cx="41"
            cy="63"
            rx="6"
            ry="4.5"
            fill="#D4B093"
            animate={waveAnim}
            transition={waveTransition}
            style={{ originX: "46px", originY: "65px" }}
          />
          <ellipse cx="79" cy="66" rx="6" ry="4.5" fill="#D4B093" />
          <circle cx="60" cy="48" r="15" fill="#DFBEA3" />
          <ellipse cx="60" cy="52" rx="7" ry="5.2" fill="#F8ECE1" />
          <motion.circle
            cx="54"
            cy="46"
            r="1.8"
            fill="#352923"
            animate={blinkAnim}
            transition={blinkTransition}
            style={{ originY: "46px" }}
          />
          <motion.circle
            cx="66"
            cy="46"
            r="1.8"
            fill="#352923"
            animate={blinkAnim}
            transition={blinkTransition}
            style={{ originY: "46px" }}
          />
          <ellipse cx="60" cy="50" rx="2.5" ry="1.8" fill="#8A5E4B" />
          <circle cx="49" cy="50" r="2.2" fill="#F3CBD4" fillOpacity="0.7" />
          <circle cx="71" cy="50" r="2.2" fill="#F3CBD4" fillOpacity="0.7" />
          {/* Twinkle star */}
          <motion.path
            d="M92 24 L94 29 L99 31 L94 33 L92 38 L90 33 L85 31 L90 29 Z"
            fill={accentColor}
            animate={active ? { rotate: [0, 20, 0], scale: [0.9, 1.15, 0.9] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8 }}
            style={{ originX: "92px", originY: "31px" }}
          />
        </svg>
      </motion.div>
    );
  }

  // Default: Birthday / Celebration Party Bear Mascot
  return (
    <motion.div
      animate={floatAnim}
      transition={floatTransition}
      className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
        {/* Floating balloon */}
        <motion.g
          animate={active ? { y: [0, -5, 0] } : undefined}
          transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
        >
          <ellipse cx="94" cy="30" rx="10" ry="12" fill={primaryColor} fillOpacity="0.88" />
          <path d="M94 42 Q88 58 82 70" stroke={accentColor} strokeWidth="1.4" />
        </motion.g>

        {/* Party Hat */}
        <polygon points="60,12 48,34 72,34" fill={accentColor} />
        <circle cx="60" cy="11" r="3.5" fill={primaryColor} />

        {/* Ears */}
        <circle cx="44" cy="38" r="7" fill="#D4B093" />
        <circle cx="76" cy="38" r="7" fill="#D4B093" />

        {/* Body */}
        <ellipse cx="60" cy="78" rx="17" ry="18" fill="#DFBEA3" />
        <ellipse cx="60" cy="80" rx="10" ry="11" fill="#F8ECE1" />

        {/* Waving Paw */}
        <motion.ellipse
          cx="39"
          cy="69"
          rx="6.5"
          ry="4.8"
          fill="#D4B093"
          animate={waveAnim}
          transition={waveTransition}
          style={{ originX: "46px", originY: "72px" }}
        />
        <ellipse cx="81" cy="72" rx="6.5" ry="4.8" fill="#D4B093" />

        {/* Head */}
        <circle cx="60" cy="52" r="17" fill="#DFBEA3" />
        <ellipse cx="60" cy="56" rx="8" ry="6" fill="#F8ECE1" />

        {/* Blinking Eyes */}
        <motion.circle
          cx="53.5"
          cy="49.5"
          r="1.9"
          fill="#352923"
          animate={blinkAnim}
          transition={blinkTransition}
          style={{ originY: "49.5px" }}
        />
        <motion.circle
          cx="66.5"
          cy="49.5"
          r="1.9"
          fill="#352923"
          animate={blinkAnim}
          transition={blinkTransition}
          style={{ originY: "49.5px" }}
        />
        <ellipse cx="60" cy="54" rx="2.6" ry="1.8" fill="#8A5E4B" />
        <path d="M57 57.5 Q60 60 63 57.5" stroke="#8A5E4B" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="48" cy="54" r="2.5" fill={primaryColor} fillOpacity="0.6" />
        <circle cx="72" cy="54" r="2.5" fill={primaryColor} fillOpacity="0.6" />
      </svg>
    </motion.div>
  );
}
