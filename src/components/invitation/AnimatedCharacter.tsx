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
  const dims = size === "sm" ? "w-16 h-14" : "w-44 h-32 sm:w-52 sm:h-36";

  const sharedDefs = (
    <defs>
      <radialGradient id="skin3d" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFE8D9" />
        <stop offset="65%" stopColor="#F1C5AC" />
        <stop offset="100%" stopColor="#D79F82" />
      </radialGradient>
      <radialGradient id="hairDark3d" cx="35%" cy="25%" r="75%">
        <stop offset="0%" stopColor="#5D463B" />
        <stop offset="65%" stopColor="#352923" />
        <stop offset="100%" stopColor="#1E1511" />
      </radialGradient>
      <radialGradient id="gold3d" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#F3DFB2" />
        <stop offset="55%" stopColor={accentColor} />
        <stop offset="100%" stopColor="#8E6C33" />
      </radialGradient>
      <radialGradient id="rose3d" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#F8D8DC" />
        <stop offset="55%" stopColor={primaryColor} />
        <stop offset="100%" stopColor="#8D5259" />
      </radialGradient>
      <linearGradient id="ivory3d" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#F8EFE6" />
        <stop offset="100%" stopColor="#DFCCB9" />
      </linearGradient>
      <filter id="charShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#352923" floodOpacity="0.18" />
      </filter>
    </defs>
  );

  // 1. WEDDING: 3D Couple Kissing with rising hearts
  if (type === "wedding") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {sharedDefs}
          <ellipse cx="90" cy="108" rx="58" ry="6" fill="#352923" fillOpacity="0.12" />

          <motion.path
            d="M90 28 C90 23 82 21 80 26 C78 32 90 39 90 39 C90 39 102 32 100 26 C98 21 90 23 90 28 Z"
            fill="url(#rose3d)"
            filter="url(#charShadow)"
            animate={
              active
                ? { y: [8, -14, -22], opacity: [0, 1, 0], scale: [0.65, 1.2, 0.85] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
            style={{ originX: "90px", originY: "30px" }}
          />
          <motion.path
            d="M106 19 C106 16 101 15 100 18 C99 21 106 25 106 25 C106 25 113 21 112 18 C111 15 106 16 106 19 Z"
            fill="url(#gold3d)"
            animate={
              active
                ? { y: [10, -10, -18], opacity: [0, 0.95, 0], scale: [0.55, 1, 0.7] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 3.2, delay: 0.45, ease: "easeInOut" }}
            style={{ originX: "106px", originY: "20px" }}
          />

          <motion.g
            filter="url(#charShadow)"
            animate={active ? { x: [0, 7, 7, 0], rotate: [0, 5, 5, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.2, times: [0, 0.35, 0.65, 1], ease: "easeInOut" }}
            style={{ originX: "68px", originY: "104px" }}
          >
            <path d="M53 66 Q68 61 81 68 L83 105 L51 105 Z" fill="url(#hairDark3d)" />
            <polygon points="63,66 72,66 67.5,81" fill="url(#ivory3d)" />
            <polygon points="63,66 67.5,68.5 63,71" fill="url(#gold3d)" />
            <polygon points="72,66 67.5,68.5 72,71" fill="url(#gold3d)" />
            <circle cx="67" cy="47" r="15.5" fill="url(#skin3d)" />
            <path d="M51 45 C51 31 79 29 83 43 C77 37 59 37 51 45 Z" fill="url(#hairDark3d)" />
            <path d="M70 46 Q74 43 78 46" stroke="#352923" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="72" cy="52" r="3" fill="#F08A95" fillOpacity="0.55" />
            <path d="M75 74 Q85 78 89 74" stroke="url(#hairDark3d)" strokeWidth="4.8" strokeLinecap="round" />
          </motion.g>

          <motion.g
            filter="url(#charShadow)"
            animate={active ? { x: [0, -7, -7, 0], rotate: [0, -5, -5, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.2, times: [0, 0.35, 0.65, 1], ease: "easeInOut" }}
            style={{ originX: "112px", originY: "104px" }}
          >
            <path d="M114 32 Q136 47 132 85 Q120 77 112 52 Z" fill="url(#ivory3d)" fillOpacity="0.92" />
            <path d="M97 68 Q112 63 125 68 L133 105 L91 105 Z" fill="url(#ivory3d)" stroke={accentColor} strokeWidth="1.2" />
            <circle cx="96" cy="80" r="5.5" fill="url(#rose3d)" />
            <circle cx="101" cy="77" r="3.8" fill="#FFF7F8" />
            <circle cx="111" cy="48" r="15" fill="url(#skin3d)" />
            <path d="M96 46 C98 32 125 32 126 47 C120 39 103 39 96 46 Z" fill="url(#hairDark3d)" />
            <circle cx="125" cy="40" r="6" fill="url(#hairDark3d)" />
            <path d="M104 33 L108 29 L112 33" stroke="url(#gold3d)" strokeWidth="2" strokeLinecap="round" />
            <path d="M101 47 Q105 44 109 47" stroke="#352923" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="106" cy="53" r="3" fill="#F08A95" fillOpacity="0.65" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // 2. ENGAGEMENT: 3D Romantic Proposal with Sparkling Ring Box
  if (type === "engagement") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {sharedDefs}
          <ellipse cx="90" cy="108" rx="58" ry="6" fill="#352923" fillOpacity="0.12" />

          {/* Kneeling Partner holding sparkling ring box */}
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { x: [0, 4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
          >
            <path d="M44 84 L68 84 L74 104 L42 104 Z" fill="url(#hairDark3d)" />
            <path d="M46 66 Q58 62 68 68 L68 88 L46 88 Z" fill="url(#hairDark3d)" />
            <circle cx="58" cy="50" r="14" fill="url(#skin3d)" />
            <path d="M44 48 C45 35 70 35 72 47 C66 41 51 41 44 48 Z" fill="url(#hairDark3d)" />
            <circle cx="63" cy="49" r="1.6" fill="#352923" />
            <path d="M58 55 Q62 58 66 55" stroke="#8A5E4B" strokeWidth="1.5" strokeLinecap="round" />
            {/* Extended arm + velvet ring box */}
            <path d="M66 72 L86 68" stroke="url(#hairDark3d)" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="85" y="61" width="12" height="10" rx="2.5" fill="url(#rose3d)" />
            <polygon points="91,52 95,57 91,61 87,57" fill="#E3F5FF" stroke={accentColor} strokeWidth="1" />
          </motion.g>

          {/* Sparkling Diamond Glow */}
          <motion.path
            d="M91 40 L93 45 L98 47 L93 49 L91 54 L89 49 L84 47 L89 45 Z"
            fill="url(#gold3d)"
            animate={active ? { scale: [0.8, 1.35, 0.8], opacity: [0.4, 1, 0.4] } : undefined}
            transition={{ repeat: Infinity, duration: 1.7 }}
            style={{ originX: "91px", originY: "47px" }}
          />

          {/* Partner cheering happily */}
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          >
            <path d="M108 66 Q122 61 134 66 L140 104 L102 104 Z" fill="url(#rose3d)" />
            <circle cx="121" cy="47" r="14.5" fill="url(#skin3d)" />
            <path d="M107 45 C109 32 134 32 135 46 C129 39 114 39 107 45 Z" fill="url(#hairDark3d)" />
            <path d="M112 46 Q115 44 118 46" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="115" cy="52" r="2.6" fill="#F08A95" fillOpacity="0.65" />
            <path d="M109 73 Q100 66 102 58" stroke="url(#skin3d)" strokeWidth="4" strokeLinecap="round" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // 3. ANNIVERSARY: 3D Couple Clinking Champagne Flutes
  if (type === "anniversary") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {sharedDefs}
          <ellipse cx="90" cy="108" rx="58" ry="6" fill="#352923" fillOpacity="0.12" />

          <motion.path
            d="M90 22 C90 17 82 15 80 20 C78 26 90 34 90 34 C90 34 102 26 100 20 C98 15 90 17 90 22 Z"
            fill="url(#rose3d)"
            filter="url(#charShadow)"
            animate={active ? { y: [4, -10, -16], opacity: [0, 1, 0], scale: [0.7, 1.2, 0.85] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
            style={{ originX: "90px", originY: "24px" }}
          />

          {/* Partner 1 + Flute */}
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { rotate: [0, 4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            style={{ originX: "58px", originY: "104px" }}
          >
            <path d="M44 67 Q58 62 70 68 L72 105 L42 105 Z" fill="url(#rose3d)" />
            <circle cx="57" cy="48" r="14.5" fill="url(#skin3d)" />
            <path d="M43 46 C43 32 69 30 72 44 C66 38 50 38 43 46 Z" fill="url(#hairDark3d)" />
            <path d="M60 47 Q63.5 44.5 67 47" stroke="#352923" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="62" cy="53" r="2.6" fill="#F08A95" fillOpacity="0.6" />
            <path d="M68 74 L83 64" stroke="url(#skin3d)" strokeWidth="4" strokeLinecap="round" />
            <polygon points="81,50 89,50 86,62 84,62" fill="#F8E7BF" stroke={accentColor} strokeWidth="1.2" />
            <line x1="85" y1="62" x2="85" y2="68" stroke={accentColor} strokeWidth="1.4" />
          </motion.g>

          {/* Partner 2 + Flute */}
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { rotate: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            style={{ originX: "122px", originY: "104px" }}
          >
            <path d="M108 68 Q122 63 135 68 L140 105 L104 105 Z" fill="url(#ivory3d)" stroke={primaryColor} strokeWidth="1.2" />
            <circle cx="121" cy="49" r="14.5" fill="url(#skin3d)" />
            <path d="M107 47 C109 33 134 33 135 48 C129 40 114 40 107 47 Z" fill="url(#hairDark3d)" />
            <path d="M111 48 Q114.5 45.5 118 48" stroke="#352923" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="116" cy="54" r="2.6" fill="#F08A95" fillOpacity="0.65" />
            <path d="M110 74 L97 64" stroke="url(#skin3d)" strokeWidth="4" strokeLinecap="round" />
            <polygon points="91,50 99,50 96,62 94,62" fill="#F8E7BF" stroke={accentColor} strokeWidth="1.2" />
            <line x1="95" y1="62" x2="95" y2="68" stroke={accentColor} strokeWidth="1.4" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // 4. BABY SHOWER: 3D Parents & Teddy on Cloud
  if (type === "baby-shower") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {sharedDefs}
          <path
            d="M36 104 C24 104 17 97 19 88 C21 80 29 76 38 78 C45 69 58 67 68 74 C76 66 92 66 101 74 C111 69 125 73 130 82 C139 82 147 89 145 97 C144 102 138 104 130 104 Z"
            fill="url(#ivory3d)"
            filter="url(#charShadow)"
          />
          <motion.path
            d="M90 22 L92 27 L97 29 L92 31 L90 36 L88 31 L83 29 L88 27 Z"
            fill="url(#gold3d)"
            animate={active ? { scale: [0.85, 1.2, 0.85], opacity: [0.5, 1, 0.5] } : undefined}
            transition={{ repeat: Infinity, duration: 2.4 }}
            style={{ originX: "90px", originY: "29px" }}
          />
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { rotate: [0, 3, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.0, ease: "easeInOut" }}
            style={{ originX: "62px", originY: "94px" }}
          >
            <path d="M48 64 Q62 60 74 65 L75 94 L47 94 Z" fill="#8DB8D6" />
            <circle cx="61" cy="47" r="14" fill="url(#skin3d)" />
            <path d="M47 45 C47 32 73 31 75 44 C69 38 54 38 47 45 Z" fill="url(#hairDark3d)" />
            <path d="M64 46 Q67 44 70 46" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="66" cy="51" r="2.5" fill="#F08A95" fillOpacity="0.6" />
          </motion.g>
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { rotate: [0, -3, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.0, ease: "easeInOut" }}
            style={{ originX: "114px", originY: "94px" }}
          >
            <path d="M100 65 Q114 60 126 65 L129 94 L98 94 Z" fill="url(#rose3d)" />
            <circle cx="113" cy="48" r="14" fill="url(#skin3d)" />
            <path d="M98 46 C100 33 127 33 128 47 C122 39 105 39 98 46 Z" fill="url(#hairDark3d)" />
            <path d="M103 47 Q106 45 109 47" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="108" cy="52" r="2.5" fill="#F08A95" fillOpacity="0.65" />
          </motion.g>
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          >
            <circle cx="82" cy="64" r="4" fill="#D4B093" />
            <circle cx="96" cy="64" r="4" fill="#D4B093" />
            <ellipse cx="89" cy="84" rx="10" ry="9" fill="#DFBEA3" />
            <circle cx="89" cy="72" r="9.5" fill="#DFBEA3" />
            <circle cx="85.5" cy="71" r="1.4" fill="#352923" />
            <circle cx="92.5" cy="71" r="1.4" fill="#352923" />
            <circle cx="85.9" cy="70.5" r="0.45" fill="#FFFFFF" />
            <circle cx="92.9" cy="70.5" r="0.45" fill="#FFFFFF" />
            <ellipse cx="89" cy="74.5" rx="3.5" ry="2.5" fill="#F8ECE1" />
          </motion.g>
        </svg>
      </div>
    );
  }

  // 5. GRADUATION: 3D Graduate Scholar tossing mortarboard cap & holding diploma
  if (type === "graduation") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {sharedDefs}
          <ellipse cx="90" cy="108" rx="48" ry="6" fill="#352923" fillOpacity="0.12" />

          {/* Tossed Mortarboard Cap */}
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { y: [0, -14, 0], rotate: [0, -12, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            style={{ originX: "90px", originY: "26px" }}
          >
            <polygon points="90,14 66,24 90,34 114,24" fill="url(#hairDark3d)" stroke={accentColor} strokeWidth="1.2" />
            <rect x="78" y="27" width="24" height="8" rx="2" fill="url(#hairDark3d)" />
            <path d="M111 24 L115 38" stroke="url(#gold3d)" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="115" cy="40" r="2.6" fill="url(#gold3d)" />
          </motion.g>

          {/* Graduate Scholar */}
          <motion.g
            filter="url(#charShadow)"
            animate={active ? { y: [0, -3, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
          >
            {/* Academic Gown + Gold Stole */}
            <path d="M68 68 Q90 62 112 68 L118 104 L62 104 Z" fill="url(#hairDark3d)" />
            <path d="M80 65 L86 104 M100 65 L94 104" stroke="url(#gold3d)" strokeWidth="4.5" strokeLinecap="round" />
            {/* Head */}
            <circle cx="90" cy="49" r="15.5" fill="url(#skin3d)" />
            <path d="M75 46 C77 33 103 33 105 46 C99 39 81 39 75 46 Z" fill="url(#hairDark3d)" />
            <path d="M82 48 Q84.5 45.5 87 48" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M93 48 Q95.5 45.5 98 48" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M86 55 Q90 59 94 55" stroke="#8A5E4B" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="80" cy="53" r="2.6" fill="#F08A95" fillOpacity="0.55" />
            <circle cx="100" cy="53" r="2.6" fill="#F08A95" fillOpacity="0.55" />
            {/* Diploma Scroll in hand */}
            <path d="M111 76 L126 68" stroke="url(#skin3d)" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="122" y="54" width="8" height="22" rx="3" transform="rotate(24 122 54)" fill="url(#ivory3d)" stroke={accentColor} strokeWidth="1.2" />
            <line x1="120" y1="64" x2="128" y2="67" stroke={primaryColor} strokeWidth="2.5" />
          </motion.g>

          {/* Celebratory Stars */}
          <motion.path
            d="M46 28 L48 33 L53 35 L48 37 L46 42 L44 37 L39 35 L44 33 Z"
            fill="url(#gold3d)"
            animate={active ? { opacity: [0.35, 1, 0.35], scale: [0.8, 1.2, 0.8] } : undefined}
            transition={{ repeat: Infinity, duration: 2.1 }}
            style={{ originX: "46px", originY: "35px" }}
          />
        </svg>
      </div>
    );
  }

  // 6. GREETING CARD: 3D Fluffy Bunny hugging a wax-sealed letter & flower
  if (type === "greeting-card") {
    return (
      <div
        className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
          {sharedDefs}
          <ellipse cx="90" cy="108" rx="46" ry="6" fill="#352923" fillOpacity="0.12" />

          <motion.g
            filter="url(#charShadow)"
            animate={active ? { y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
          >
            {/* Floppy Bunny Ears */}
            <motion.ellipse
              cx="76"
              cy="28"
              rx="6.5"
              ry="16"
              transform="rotate(-12 76 28)"
              fill="url(#ivory3d)"
              stroke="#DFCCB9"
              strokeWidth="1.2"
              animate={active ? { rotate: [-12, -18, -12] } : undefined}
              transition={{ repeat: Infinity, duration: 2.4 }}
              style={{ originX: "80px", originY: "42px" }}
            />
            <ellipse cx="76" cy="28" rx="3.2" ry="10" transform="rotate(-12 76 28)" fill="#F7D6DB" />
            <motion.ellipse
              cx="104"
              cy="28"
              rx="6.5"
              ry="16"
              transform="rotate(12 104 28)"
              fill="url(#ivory3d)"
              stroke="#DFCCB9"
              strokeWidth="1.2"
              animate={active ? { rotate: [12, 18, 12] } : undefined}
              transition={{ repeat: Infinity, duration: 2.4 }}
              style={{ originX: "100px", originY: "42px" }}
            />
            <ellipse cx="104" cy="28" rx="3.2" ry="10" transform="rotate(12 104 28)" fill="#F7D6DB" />

            {/* Bunny Body & Head */}
            <ellipse cx="90" cy="84" rx="20" ry="18" fill="url(#ivory3d)" stroke="#DFCCB9" strokeWidth="1.2" />
            <circle cx="90" cy="54" r="18" fill="url(#ivory3d)" stroke="#DFCCB9" strokeWidth="1.2" />
            <circle cx="83" cy="52" r="2" fill="#352923" />
            <circle cx="97" cy="52" r="2" fill="#352923" />
            <circle cx="83.6" cy="51.4" r="0.65" fill="#FFFFFF" />
            <circle cx="97.6" cy="51.4" r="0.65" fill="#FFFFFF" />
            <ellipse cx="90" cy="56" rx="2.8" ry="2" fill="url(#rose3d)" />
            <circle cx="77" cy="56" r="2.8" fill="#F7B2BE" fillOpacity="0.7" />
            <circle cx="103" cy="56" r="2.8" fill="#F7B2BE" fillOpacity="0.7" />

            {/* Wax-sealed Letter held in paws */}
            <rect x="74" y="72" width="32" height="22" rx="4" fill="#FAF0EE" stroke={accentColor} strokeWidth="1.3" />
            <path d="M74 74 L90 85 L106 74" stroke={accentColor} strokeWidth="1.2" />
            <circle cx="90" cy="85" r="4" fill="url(#rose3d)" />
          </motion.g>

          <motion.path
            d="M126 36 C126 32 121 30 119 34 C117 38 126 44 126 44 C126 44 135 38 133 34 C131 30 126 32 126 36 Z"
            fill="url(#rose3d)"
            animate={active ? { y: [0, -6, 0], scale: [1, 1.15, 1] } : undefined}
            transition={{ repeat: Infinity, duration: 2.2 }}
            style={{ originX: "126px", originY: "36px" }}
          />
        </svg>
      </div>
    );
  }

  // 7. BIRTHDAY: 3D Friends Cutting & Feeding Cake Together
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${dims} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 180 120" className="w-full h-full" fill="none">
        {sharedDefs}
        <ellipse cx="90" cy="108" rx="62" ry="6" fill="#352923" fillOpacity="0.12" />

        {/* Left Person (Birthday Honoree) */}
        <motion.g
          filter="url(#charShadow)"
          animate={active ? { y: [0, -3, 0] } : undefined}
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
        >
          <polygon points="50,14 40,34 60,34" fill="url(#gold3d)" />
          <circle cx="50" cy="13" r="3.4" fill="url(#rose3d)" />
          <path d="M35 67 Q50 62 65 67 L67 103 L33 103 Z" fill="url(#rose3d)" />
          <circle cx="50" cy="48" r="15" fill="url(#skin3d)" />
          <path d="M35 45 C36 32 64 32 65 45 C59 38 41 38 35 45 Z" fill="url(#hairDark3d)" />
          <path d="M44 47 Q46.5 44.5 49 47" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M52 47 Q54.5 44.5 57 47" stroke="#352923" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M47 53 Q50 57 53 53" stroke="#A66C72" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="42" cy="52" r="2.6" fill="#F08A95" fillOpacity="0.65" />
          <circle cx="58" cy="52" r="2.6" fill="#F08A95" fillOpacity="0.65" />
          <motion.path
            d="M37 74 Q26 66 30 58"
            stroke="url(#skin3d)"
            strokeWidth="4.8"
            strokeLinecap="round"
            animate={active ? { rotate: [0, 12, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 1.5 }}
            style={{ originX: "37px", originY: "74px" }}
          />
        </motion.g>

        {/* 3D Cake on Stand */}
        <g filter="url(#charShadow)">
          <rect x="75" y="94" width="30" height="4" rx="2" fill="url(#gold3d)" />
          <rect x="87" y="98" width="6" height="7" fill="url(#gold3d)" />
          <rect x="73" y="79" width="34" height="15" rx="4" fill="url(#ivory3d)" stroke={primaryColor} strokeWidth="1.3" />
          <path d="M73 84 Q80 88 85 84 Q90 88 95 84 Q100 88 107 84" stroke="url(#rose3d)" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="89" y="69" width="3" height="10" rx="1" fill="url(#gold3d)" />
          <motion.ellipse
            cx="90.5"
            cy="65.5"
            rx="2.5"
            ry="4"
            fill="#F4B942"
            animate={active ? { scaleY: [1, 1.22, 0.95, 1.15, 1] } : undefined}
            transition={{ repeat: Infinity, duration: 1.2 }}
            style={{ originX: "90.5px", originY: "69px" }}
          />
        </g>

        {/* Right Person feeding slice */}
        <motion.g
          filter="url(#charShadow)"
          animate={active ? { x: [0, -6, -6, 0] } : undefined}
          transition={{ repeat: Infinity, duration: 2.8, times: [0, 0.4, 0.7, 1], ease: "easeInOut" }}
        >
          <path d="M115 67 Q130 62 145 67 L147 103 L113 103 Z" fill="url(#hairDark3d)" />
          <circle cx="130" cy="48" r="15" fill="url(#skin3d)" />
          <path d="M115 46 C116 33 144 33 145 46 C139 39 121 39 115 46 Z" fill="url(#hairDark3d)" />
          <circle cx="125" cy="47" r="1.8" fill="#352923" />
          <circle cx="134" cy="47" r="1.8" fill="#352923" />
          <circle cx="125.6" cy="46.4" r="0.6" fill="#FFFFFF" />
          <circle cx="134.6" cy="46.4" r="0.6" fill="#FFFFFF" />
          <path d="M126 53 Q129.5 56 133 53" stroke="#8A5E4B" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="122" cy="52" r="2.5" fill="#F08A95" fillOpacity="0.6" />

          <motion.g
            animate={active ? { x: [0, -26, -26, 0], y: [0, -14, -14, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8, times: [0, 0.4, 0.7, 1], ease: "easeInOut" }}
          >
            <path d="M117 75 L96 72" stroke="url(#skin3d)" strokeWidth="4.4" strokeLinecap="round" />
            <line x1="96" y1="72" x2="84" y2="70" stroke="url(#gold3d)" strokeWidth="2.2" strokeLinecap="round" />
            <polygon points="84,65 76,71 84,72" fill="url(#ivory3d)" stroke={primaryColor} strokeWidth="1.2" />
          </motion.g>
        </motion.g>

        <motion.path
          d="M90 20 L92 25 L97 27 L92 29 L90 34 L88 29 L83 27 L88 25 Z"
          fill="url(#gold3d)"
          animate={active ? { opacity: [0.35, 1, 0.35], scale: [0.85, 1.2, 0.85] } : undefined}
          transition={{ repeat: Infinity, duration: 2.0 }}
          style={{ originX: "90px", originY: "27px" }}
        />
      </svg>
    </div>
  );
}
