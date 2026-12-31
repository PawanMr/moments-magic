"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Sparkles, Star } from "lucide-react";
import { KandyanWeddingOpener } from "@/components/invitation/KandyanWeddingOpener";
import { KandyanMandalaCinemaOpener } from "@/components/invitation/KandyanMandalaCinemaOpener";
import { RoyalBespokeOpener } from "@/components/invitation/RoyalBespokeOpener";
import type { Language, TemplateType } from "@/types/database";

interface EnvelopeTheme {
  shell: string;
  flap: string;
  flapBack: string;
  lining: string;
  ribbon: string;
  sealBg: string;
  sealInner: string;
  border: string;
  badgeText: string;
  badgeTextSi: string;
}

const ENVELOPE_THEMES: Record<TemplateType, EnvelopeTheme> = {
  birthday: {
    shell: "linear-gradient(180deg, #FBF2EA 0%, #F2DFD0 100%)",
    flap: "linear-gradient(180deg, #FFFBF6 0%, #F3E2D4 100%)",
    flapBack: "linear-gradient(180deg, #E8D0BD 0%, #F6EDE5 100%)",
    lining: "linear-gradient(135deg, #C68F91 0%, #D9B980 50%, #C5A46D 100%)",
    ribbon: "linear-gradient(90deg, #B98083 0%, #D9AAAD 48%, #C68F91 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #E4C993 0%, #C5A46D 55%, #9B7436 100%)",
    sealInner: "#A98242",
    border: "#DEC8B6",
    badgeText: "Birthday Soirée",
    badgeTextSi: "උපන්දින සැමරුම",
  },
  wedding: {
    shell: "linear-gradient(180deg, #FFFCF8 0%, #F1E5DC 100%)",
    flap: "linear-gradient(180deg, #FFFFFF 0%, #F4E9E0 100%)",
    flapBack: "linear-gradient(180deg, #E8DACB 0%, #F9F3EC 100%)",
    lining: "linear-gradient(135deg, #EFE3D2 0%, #D9C3A3 100%)",
    ribbon: "linear-gradient(90deg, #B38E51 0%, #E5CE9E 50%, #C5A46D 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #E2C792 0%, #C5A46D 58%, #8F6D35 100%)",
    sealInner: "#9B7840",
    border: "#DFCCB9",
    badgeText: "Wedding Invitation",
    badgeTextSi: "මංගල ආරාධනාව",
  },
  anniversary: {
    shell: "linear-gradient(180deg, #F5E6E4 0%, #EAD3D2 100%)",
    flap: "linear-gradient(180deg, #FCF3F2 0%, #EBD6D4 100%)",
    flapBack: "linear-gradient(180deg, #DDC0BF 0%, #F7EAE9 100%)",
    lining: "linear-gradient(135deg, #A66C72 0%, #C68F91 100%)",
    ribbon: "linear-gradient(90deg, #91585E 0%, #C68F91 50%, #A66C72 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #CFA0A4 0%, #A66C72 58%, #774348 100%)",
    sealInner: "#8A5056",
    border: "#D8BCBB",
    badgeText: "Anniversary Celebration",
    badgeTextSi: "ආදරණීය සංවත්සරය",
  },
  "baby-shower": {
    shell: "linear-gradient(180deg, #F5F2EE 0%, #F6E9E8 100%)",
    flap: "linear-gradient(180deg, #FFFCF8 0%, #F6EDE8 100%)",
    flapBack: "linear-gradient(180deg, #E8DBD6 0%, #FAF5F1 100%)",
    lining: "linear-gradient(135deg, #F0DADB 0%, #E8DFC9 100%)",
    ribbon: "linear-gradient(90deg, #C68F91 0%, #EBD0D1 50%, #C68F91 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #E6CFA0 0%, #C5A46D 60%, #9E7B42 100%)",
    sealInner: "#A9864C",
    border: "#E3D4CD",
    badgeText: "Baby Shower",
    badgeTextSi: "බේබි ෂවර් ආරාධනාව",
  },
  graduation: {
    shell: "linear-gradient(180deg, #F7F1E8 0%, #ECE1D2 100%)",
    flap: "linear-gradient(180deg, #FFFCF8 0%, #EEE4D5 100%)",
    flapBack: "linear-gradient(180deg, #DBD0C0 0%, #F8F2EA 100%)",
    lining: "linear-gradient(135deg, #352923 0%, #57453B 100%)",
    ribbon: "linear-gradient(90deg, #352923 0%, #665145 50%, #352923 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #E5CA94 0%, #C5A46D 58%, #916D31 100%)",
    sealInner: "#9B783B",
    border: "#D9C7B4",
    badgeText: "Graduation Honours",
    badgeTextSi: "උපාධි උත්සවය",
  },
  engagement: {
    shell: "linear-gradient(180deg, #FBF1EF 0%, #EFE0DE 100%)",
    flap: "linear-gradient(180deg, #FFFCFB 0%, #F2E4E2 100%)",
    flapBack: "linear-gradient(180deg, #E2CCCA 0%, #FAF1F0 100%)",
    lining: "linear-gradient(135deg, #C68F91 0%, #A66C72 100%)",
    ribbon: "linear-gradient(90deg, #B57B7E 0%, #E3BCBE 50%, #C68F91 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #E3C994 0%, #C5A46D 58%, #8F6D35 100%)",
    sealInner: "#9B7840",
    border: "#E0C9C7",
    badgeText: "Engagement Suite",
    badgeTextSi: "විවාහ ගිවිස ගැනීම",
  },
  "greeting-card": {
    shell: "linear-gradient(180deg, #FAF3EB 0%, #EFE3D4 100%)",
    flap: "linear-gradient(180deg, #FFFCF8 0%, #F2E6D9 100%)",
    flapBack: "linear-gradient(180deg, #E3D3C1 0%, #FAF4EC 100%)",
    lining: "linear-gradient(135deg, #DFCCB9 0%, #C5A46D 100%)",
    ribbon: "linear-gradient(90deg, #B38E51 0%, #E0C799 50%, #C5A46D 100%)",
    sealBg: "radial-gradient(circle at 32% 28%, #D4A1A4 0%, #C68F91 55%, #8D555B 100%)",
    sealInner: "#985E64",
    border: "#E2D0BE",
    badgeText: "Personal Greeting",
    badgeTextSi: "සුභ පැතුම් පත",
  },
};

function getMonogram(personName: string, partnerName?: string, type?: TemplateType): string {
  const first = personName?.trim()?.[0]?.toUpperCase() || "M";
  if (partnerName?.trim()) {
    const second = partnerName.trim()[0].toUpperCase();
    return `${first}&${second}`;
  }
  if (type === "anniversary") return "♥";
  if (type === "baby-shower") return "★";
  return first;
}

const FLOATING_DECOR = [
  { left: "8%", top: "18%", size: "w-4 h-4", dur: 5.2, delay: 0.1 },
  { left: "20%", top: "70%", size: "w-3.5 h-3.5", dur: 6.1, delay: 0.8 },
  { left: "82%", top: "20%", size: "w-4 h-4", dur: 5.7, delay: 0.4 },
  { left: "90%", top: "66%", size: "w-3.5 h-3.5", dur: 6.4, delay: 1.1 },
  { left: "14%", top: "44%", size: "w-2.5 h-2.5", dur: 4.8, delay: 1.4 },
  { left: "87%", top: "42%", size: "w-2.5 h-2.5", dur: 5.0, delay: 0.6 },
];

interface EnvelopeOpenerProps {
  templateType: TemplateType;
  entranceStyle?: "kandyan-walk" | "wax-envelope" | "royal-bespoke";
  designSlug?: string;
  displayTitle: string;
  displayPerson: string;
  displayPartner?: string;
  ageOrMilestone?: string;
  accentColor: string;
  primaryColor: string;
  lang: Language;
  hasMusic?: boolean;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  onOpened: () => void;
}

export function EnvelopeOpener({
  templateType,
  entranceStyle,
  designSlug,
  displayTitle,
  displayPerson,
  displayPartner,
  ageOrMilestone,
  accentColor,
  primaryColor,
  lang,
  hasMusic,
  musicPlaying,
  onToggleMusic,
  onOpened,
}: EnvelopeOpenerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<"sealed" | "breaking" | "opening">("sealed");
  const timersRef = useRef<number[]>([]);

  const theme = ENVELOPE_THEMES[templateType] || ENVELOPE_THEMES["greeting-card"];
  const monogram = getMonogram(displayPerson, displayPartner, templateType);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleBreakSeal = () => {
    if (stage !== "sealed") return;
    if (prefersReducedMotion) {
      onOpened();
      return;
    }

    // Stage 1: wax seal breaks & ribbon releases
    setStage("breaking");

    // Stage 2: flap lifts in 3D & invitation card slides upward out of pocket
    const openTimer = window.setTimeout(() => {
      setStage("opening");
    }, 240);

    // Stage 3: reveal full interactive invitation card
    const doneTimer = window.setTimeout(() => {
      onOpened();
    }, 1350);

    timersRef.current.push(openTimer, doneTimer);
  };

  const isBreakingOrOpening = stage === "breaking" || stage === "opening";
  const isOpening = stage === "opening";

  if (templateType === "wedding" && designSlug === "kandyan-mandala-crest") {
    return (
      <KandyanMandalaCinemaOpener
        displayTitle={displayTitle}
        displayPerson={displayPerson}
        displayPartner={displayPartner}
        lang={lang}
        stage={stage}
        hasMusic={hasMusic}
        musicPlaying={musicPlaying}
        onToggleMusic={onToggleMusic}
        onReveal={handleBreakSeal}
      />
    );
  }

  if (templateType === "wedding" && entranceStyle === "royal-bespoke") {
    return (
      <RoyalBespokeOpener
        displayTitle={displayTitle}
        displayPerson={displayPerson}
        displayPartner={displayPartner}
        accentColor={accentColor}
        lang={lang}
        stage={stage}
        hasMusic={hasMusic}
        musicPlaying={musicPlaying}
        onToggleMusic={onToggleMusic}
        onReveal={handleBreakSeal}
      />
    );
  }

  if (templateType === "wedding" && entranceStyle !== "wax-envelope") {
    return (
      <KandyanWeddingOpener
        displayTitle={displayTitle}
        displayPerson={displayPerson}
        displayPartner={displayPartner}
        accentColor={accentColor}
        primaryColor={primaryColor}
        lang={lang}
        stage={stage}
        hasMusic={hasMusic}
        musicPlaying={musicPlaying}
        onToggleMusic={onToggleMusic}
        onReveal={handleBreakSeal}
      />
    );
  }

  return (
    <div className="relative z-10 flex flex-col items-center justify-center px-4 pt-12 pb-14 sm:pt-20 sm:pb-20 text-center">
      {/* Subtle floating decorative elements */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_DECOR.map((item, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -14, 0],
                x: [0, i % 2 === 0 ? 5 : -5, 0],
                opacity: [0.22, 0.58, 0.22],
                rotate: [0, i % 2 === 0 ? 12 : -12, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: item.dur,
                delay: item.delay,
                ease: "easeInOut",
              }}
              style={{
                left: item.left,
                top: item.top,
                color: i % 2 === 0 ? accentColor : primaryColor,
              }}
              className="absolute"
            >
              {templateType === "anniversary" ? (
                <Heart className={`${item.size} fill-current`} />
              ) : templateType === "baby-shower" ? (
                <Star className={`${item.size} fill-current`} />
              ) : (
                <Sparkles className={item.size} />
              )}
            </motion.div>
          ))}
        </div>
      )}

      <motion.span
        animate={{ opacity: isOpening ? 0 : 1, y: isOpening ? -8 : 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8 inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8]/90 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A66C72] shadow-sm"
      >
        <Sparkles className="w-3 h-3 text-[#C5A46D]" />
        {lang === "si" ? theme.badgeTextSi : theme.badgeText}
      </motion.span>

      {/* Realistic 3D Envelope Assembly */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
        animate={
          isOpening
            ? { opacity: 1, y: 26, scale: 0.98 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        whileHover={
          !prefersReducedMotion && stage === "sealed"
            ? { y: -4, rotateX: 2, rotateY: -2 }
            : undefined
        }
        className="relative w-full max-w-[440px] mx-auto pt-8 sm:pt-12"
        style={{ perspective: "1300px" }}
      >
        {/* Soft table drop shadow beneath envelope */}
        <motion.div
          animate={
            isOpening
              ? { scale: 0.92, opacity: 0.22 }
              : { scale: 1, opacity: 0.35 }
          }
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute left-8 right-8 -bottom-4 h-7 rounded-full bg-[#352923] blur-2xl"
          aria-hidden="true"
        />

        <div
          className="relative h-[265px] sm:h-[310px] w-full rounded-2xl shadow-[0_28px_65px_-22px_rgba(53,41,35,0.3)]"
          style={{ border: `1px solid ${theme.border}`, background: theme.shell }}
        >
          {/* Paper Back Texture + Foil Inner Lining */}
          <div
            className="absolute inset-[5px] rounded-xl opacity-95 overflow-hidden"
            style={{ background: theme.lining }}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,252,248,0.85) 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }}
            />
          </div>

          {/* Sliding Inner Invitation Card */}
          <motion.div
            initial={false}
            animate={
              isOpening
                ? { y: -128, scale: 1.03, rotateZ: -0.6 }
                : isBreakingOrOpening
                  ? { y: 4, scale: 0.97, rotateZ: 0 }
                  : { y: 12, scale: 0.95, rotateZ: 0 }
            }
            transition={{
              duration: 0.85,
              delay: isOpening ? 0.16 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ zIndex: isOpening ? 24 : 10 }}
            className="absolute left-4 right-4 sm:left-5 sm:right-5 top-3 bottom-5 rounded-xl bg-[#FFFCF8] border border-[#E7D8CB] shadow-[0_14px_32px_rgba(53,41,35,0.16)] flex flex-col items-center justify-center px-5 py-4"
          >
            <div className="absolute inset-2.5 rounded-lg border border-[#C5A46D]/35 pointer-events-none" />
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A66C72] mb-1.5">
              {displayTitle}
            </p>
            <h1 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#352923] leading-snug">
              {displayPerson}
              {displayPartner ? ` & ${displayPartner}` : ""}
            </h1>
            {ageOrMilestone && (
              <p className="mt-1.5 font-serif-luxury italic text-sm text-[#C5A46D]">
                {ageOrMilestone}
              </p>
            )}
            <div className="mt-3 w-12 h-px bg-[#C5A46D]/60" />
          </motion.div>

          {/* Left Envelope Fold */}
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl z-[25]"
            style={{
              background: theme.shell,
              clipPath: "polygon(0 0, 51% 54%, 0 100%)",
              filter: "drop-shadow(1px 0 3px rgba(53,41,35,0.06))",
            }}
          />

          {/* Right Envelope Fold */}
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl z-[25]"
            style={{
              background: theme.shell,
              clipPath: "polygon(100% 0, 49% 54%, 100% 100%)",
              filter: "drop-shadow(-1px 0 3px rgba(53,41,35,0.06))",
            }}
          />

          {/* Bottom Envelope Pocket Fold */}
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl z-[26]"
            style={{
              background: theme.flap,
              clipPath: "polygon(0 100%, 50% 46%, 100% 100%)",
              filter: "drop-shadow(0 -3px 7px rgba(53,41,35,0.09))",
            }}
          />

          {/* Delicate diagonal pocket crease lines */}
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl z-[27] opacity-45"
            style={{
              borderBottom: `1px solid ${theme.border}`,
              backgroundImage: `linear-gradient(to top right, transparent 49.7%, ${theme.border} 50%, transparent 50.3%), linear-gradient(to top left, transparent 49.7%, ${theme.border} 50%, transparent 50.3%)`,
            }}
          />

          {/* Silk Ribbon across center (parts gently on break) */}
          <motion.div
            initial={false}
            animate={
              isBreakingOrOpening
                ? { x: "-40%", opacity: 0 }
                : { x: "0%", opacity: 0.92 }
            }
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="pointer-events-none absolute left-0 right-1/2 top-[48%] h-4 sm:h-5 z-[28] shadow-sm rounded-l-sm"
            style={{ background: theme.ribbon }}
          />
          <motion.div
            initial={false}
            animate={
              isBreakingOrOpening
                ? { x: "40%", opacity: 0 }
                : { x: "0%", opacity: 0.92 }
            }
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="pointer-events-none absolute left-1/2 right-0 top-[48%] h-4 sm:h-5 z-[28] shadow-sm rounded-r-sm"
            style={{ background: theme.ribbon }}
          />

          {/* 3D Animated Top Flap (folds cleanly behind rising card) */}
          <motion.div
            initial={false}
            animate={
              isOpening
                ? { rotateX: 175, zIndex: 8 }
                : { rotateX: 0, zIndex: 32 }
            }
            transition={{
              rotateX: { duration: 0.65, ease: [0.4, 0, 0.2, 1] },
              zIndex: { delay: isOpening ? 0.22 : 0 },
            }}
            style={{
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
              clipPath: "polygon(0 0, 100% 0, 50% 59%)",
              background: isOpening ? theme.flapBack : theme.flap,
            }}
            className="pointer-events-none absolute inset-0 rounded-t-2xl shadow-[0_8px_20px_rgba(53,41,35,0.12)]"
          >
            {/* Subtle top-edge highlight on flap */}
            <div className="absolute inset-x-4 top-0 h-px bg-white/75" />
          </motion.div>

          {/* Subtle pulsing halo around wax seal while sealed */}
          {!prefersReducedMotion && stage === "sealed" && (
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.24, 1], opacity: [0.35, 0, 0.35] }}
              transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
              className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-[35] w-20 h-20 rounded-full"
              style={{ border: `2px solid ${accentColor}` }}
            />
          )}

          {/* Interactive Embossed Wax Seal Button (touch-friendly) */}
          <motion.button
            type="button"
            onClick={handleBreakSeal}
            aria-label={lang === "si" ? "ආරාධනාව විවෘත කරන්න" : "Open Invitation"}
            whileHover={
              !prefersReducedMotion && stage === "sealed"
                ? { scale: 1.07, rotate: -2 }
                : undefined
            }
            whileTap={
              !prefersReducedMotion && stage === "sealed"
                ? { scale: 0.92 }
                : undefined
            }
            animate={
              isBreakingOrOpening
                ? { scale: [1, 1.12, 0.35], opacity: 0, rotate: -18 }
                : { scale: 1, opacity: 1, rotate: 0 }
            }
            transition={{ duration: 0.36, ease: "easeInOut" }}
            className="touch-manipulation absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-[40] w-[76px] h-[76px] sm:w-20 sm:h-20 rounded-full border-[3px] border-[#FFFCF8]/85 shadow-[0_12px_28px_rgba(53,41,35,0.34),inset_0_2px_6px_rgba(255,255,255,0.35)] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2"
            style={{ background: theme.sealBg }}
          >
            <span
              className="w-[54px] h-[54px] sm:w-14 sm:h-14 rounded-full border border-dashed border-[#FFFCF8]/75 flex items-center justify-center font-serif-luxury italic text-xl text-[#FFFCF8] shadow-inner"
              style={{ backgroundColor: `${theme.sealInner}33` }}
            >
              {monogram}
            </span>
          </motion.button>
        </div>
      </motion.div>

      {/* Accessible Open Invitation Action Button */}
      <div className="mt-10 space-y-3">
        <motion.button
          type="button"
          onClick={handleBreakSeal}
          disabled={stage !== "sealed"}
          whileHover={!prefersReducedMotion && stage === "sealed" ? { scale: 1.03 } : undefined}
          whileTap={!prefersReducedMotion && stage === "sealed" ? { scale: 0.97 } : undefined}
          style={{ backgroundColor: accentColor }}
          className="touch-manipulation inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-semibold text-[#FFFCF8] shadow-lg hover:opacity-95 disabled:opacity-75 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#352923] focus-visible:ring-offset-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {stage !== "sealed"
              ? lang === "si"
                ? "විවෘත වෙමින්..."
                : "Opening Your Invitation..."
              : lang === "si"
                ? "ආරාධනාව විවෘත කරන්න"
                : "Open Invitation"}
          </span>
        </motion.button>

        <p className="text-xs text-[#76645B]">
          {lang === "si"
            ? "මුද්‍රාව බිඳ විවෘත කිරීමට ඔබන්න • සංගීතය ඔබේ කැමැත්ත පරිදි පාලනය කළ හැක"
            : "Tap the wax seal or button to open • Music is always user-controlled"}
        </p>
      </div>
    </div>
  );
}
