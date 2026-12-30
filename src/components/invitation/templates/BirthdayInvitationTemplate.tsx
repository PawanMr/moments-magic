"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Calendar,
  Clock,
  Flame,
  MapPin,
  PartyPopper,
  Shirt,
  Sparkles,
} from "lucide-react";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";
import { AnimatedCharacter } from "@/components/invitation/AnimatedCharacter";
import { CountdownTimer } from "@/components/invitation/CountdownTimer";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { PhotoGallery } from "@/components/invitation/PhotoGallery";
import { RsvpSection } from "@/components/invitation/RsvpSection";
import type { Invitation, Language } from "@/types/database";

interface BirthdayInvitationTemplateProps {
  invitation: Invitation;
  lang: Language;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  embedded?: boolean;
  isPreviewOnly?: boolean;
}

function extractAgeNumber(milestone?: string): string | null {
  if (!milestone) return null;
  const match = /(\d{1,3})(?:st|nd|rd|th|\b)/i.exec(milestone);
  return match ? match[1] : null;
}

function InteractiveBirthdayCake({
  primary,
  accent,
  animationsActive,
  lang,
  onBlowConfetti,
}: {
  primary: string;
  accent: string;
  animationsActive: boolean;
  lang: Language;
  onBlowConfetti: () => void;
}) {
  const [candlesLit, setCandlesLit] = useState(true);

  const handleToggleCandles = () => {
    if (candlesLit) {
      setCandlesLit(false);
      onBlowConfetti();
    } else {
      setCandlesLit(true);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-2.5">
      <button
        type="button"
        onClick={handleToggleCandles}
        aria-label={
          candlesLit
            ? lang === "si"
              ? "ඉටිපන්දම් නිවා ප්‍රාර්ථනාවක් කරන්න"
              : "Tap to blow out the birthday candles and make a wish"
            : lang === "si"
              ? "ඉටිපන්දම් නැවත දල්වන්න"
              : "Tap to relight the birthday candles"
        }
        className="touch-manipulation group relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded-3xl p-2 transition-transform active:scale-95"
      >
        <svg viewBox="0 0 260 210" className="w-48 h-40 sm:w-56 sm:h-44 mx-auto drop-shadow-sm">
          {/* Cake stand */}
          <ellipse cx="130" cy="186" rx="96" ry="11" fill="#E6D5C5" />
          <ellipse cx="130" cy="182" rx="90" ry="9" fill="#FAF3EC" stroke="#DFCCB9" strokeWidth="1.5" />
          {/* Bottom tier */}
          <rect x="46" y="130" width="168" height="50" rx="12" fill="#FFFCF8" stroke={accent} strokeWidth="2" />
          <path
            d="M46 146 Q74 162 102 146 Q130 162 158 146 Q186 162 214 146"
            stroke={primary}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Pearl border dots */}
          {[62, 84, 106, 130, 154, 176, 198].map((cx) => (
            <circle key={cx} cx={cx} cy="172" r="2.8" fill={accent} opacity="0.7" />
          ))}
          {/* Top tier */}
          <rect x="76" y="88" width="108" height="44" rx="10" fill="#F6EDE5" stroke={primary} strokeWidth="2" />
          <path
            d="M76 104 Q94 116 112 104 Q130 116 148 104 Q166 116 184 104"
            stroke={accent}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Candles */}
          <rect x="103" y="54" width="7" height="34" rx="3" fill={accent} />
          <rect x="126.5" y="46" width="7" height="42" rx="3" fill="#A66C72" />
          <rect x="150" y="54" width="7" height="34" rx="3" fill={accent} />
          {/* Candle flames */}
          {candlesLit ? (
            <>
              <motion.ellipse
                cx="106.5"
                cy="43"
                rx="5"
                ry="9"
                fill="#F5B841"
                animate={
                  animationsActive
                    ? { scaleY: [1, 1.24, 0.92, 1], opacity: [0.92, 1, 0.85, 1] }
                    : undefined
                }
                transition={{ repeat: Infinity, duration: 1.35 }}
              />
              <motion.ellipse
                cx="130"
                cy="34"
                rx="5.5"
                ry="10"
                fill="#F5B841"
                animate={
                  animationsActive
                    ? { scaleY: [1, 1.28, 0.9, 1], opacity: [0.95, 1, 0.86, 1] }
                    : undefined
                }
                transition={{ repeat: Infinity, duration: 1.15, delay: 0.18 }}
              />
              <motion.ellipse
                cx="153.5"
                cy="43"
                rx="5"
                ry="9"
                fill="#F5B841"
                animate={
                  animationsActive
                    ? { scaleY: [1, 1.22, 0.94, 1], opacity: [0.9, 1, 0.85, 1] }
                    : undefined
                }
                transition={{ repeat: Infinity, duration: 1.45, delay: 0.35 }}
              />
              <circle cx="130" cy="34" r="16" fill="#F5B841" opacity="0.14" />
            </>
          ) : (
            <>
              <motion.path
                d="M106.5 50 Q102 40 108 31"
                stroke="#A89A90"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: [0, 0.7, 0], y: -12 }}
                transition={{ duration: 1.6 }}
              />
              <motion.path
                d="M130 42 Q135 30 128 20"
                stroke="#A89A90"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: [0, 0.7, 0], y: -14 }}
                transition={{ duration: 1.7, delay: 0.1 }}
              />
              <motion.path
                d="M153.5 50 Q158 40 152 31"
                stroke="#A89A90"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: [0, 0.7, 0], y: -12 }}
                transition={{ duration: 1.6, delay: 0.2 }}
              />
            </>
          )}
        </svg>
      </button>

      <button
        type="button"
        onClick={handleToggleCandles}
        className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-1.5 text-[11px] font-semibold text-[#A66C72] shadow-sm hover:border-[#C5A46D] transition-colors"
      >
        <Flame className={`w-3.5 h-3.5 ${candlesLit ? "text-[#F5B841]" : "text-[#A89A90]"}`} />
        <span>
          {candlesLit
            ? lang === "si"
              ? "ඉටිපන්දම් නිවා ප්‍රාර්ථනාවක් කරන්න"
              : "Make a Wish — Blow Out Candles"
            : lang === "si"
              ? "සුභ ප්‍රාර්ථනාවක්! නැවත දල්වන්න"
              : "Wish Made! Tap to Relight"}
        </span>
      </button>
    </div>
  );
}

function FloatingBalloonsAndSparkles({
  primary,
  accent,
}: {
  primary: string;
  accent: string;
}) {
  const balloons = [
    { left: "4%", top: "7%", size: "w-9 h-11 sm:w-12 sm:h-15", color: primary, dur: 6.2, delay: 0 },
    { left: "90%", top: "10%", size: "w-8 h-10 sm:w-11 sm:h-14", color: accent, dur: 5.8, delay: 0.9 },
    { left: "11%", top: "46%", size: "w-7 h-9 sm:w-10 sm:h-12", color: "#DFCCB9", dur: 7.0, delay: 1.5, hideMobile: true },
    { left: "86%", top: "54%", size: "w-8 h-10 sm:w-11 sm:h-13", color: "#A66C72", dur: 6.6, delay: 0.5, hideMobile: true },
  ];

  const sparkles = [
    { left: "16%", top: "14%", delay: 0.2 },
    { left: "80%", top: "18%", delay: 1.0 },
    { left: "6%", top: "72%", delay: 0.7 },
    { left: "92%", top: "78%", delay: 1.6 },
    { left: "24%", top: "36%", delay: 1.3 },
    { left: "76%", top: "38%", delay: 0.4 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {balloons.map((b, idx) => (
        <motion.div
          key={idx}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: [0, -22, 0], x: [0, idx % 2 === 0 ? 6 : -6, 0], opacity: 0.62 }}
          transition={{ repeat: Infinity, duration: b.dur, delay: b.delay, ease: "easeInOut" }}
          style={{ left: b.left, top: b.top }}
          className={`absolute ${b.hideMobile ? "hidden sm:block" : "block"}`}
        >
          <div
            className={`${b.size} rounded-full relative shadow-md`}
            style={{
              background: `radial-gradient(circle at 30% 25%, rgba(255,252,248,0.55) 0%, ${b.color} 48%, ${b.color} 100%)`,
            }}
          />
          <div className="w-1.5 h-1.5 mx-auto -mt-0.5 rotate-45" style={{ backgroundColor: b.color }} />
          <div className="w-px h-14 sm:h-20 mx-auto bg-gradient-to-b from-[#C5A46D]/60 to-transparent" />
        </motion.div>
      ))}

      {sparkles.map((s, idx) => (
        <motion.div
          key={`sp-${idx}`}
          animate={{ opacity: [0.18, 0.75, 0.18], scale: [0.85, 1.15, 0.85] }}
          transition={{ repeat: Infinity, duration: 3.4 + idx * 0.4, delay: s.delay }}
          style={{ left: s.left, top: s.top, color: idx % 2 === 0 ? accent : primary }}
          className="absolute"
        >
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
        </motion.div>
      ))}
    </div>
  );
}

export function BirthdayInvitationTemplate({
  invitation,
  lang,
  musicPlaying,
  onToggleMusic,
  embedded = false,
  isPreviewOnly = false,
}: BirthdayInvitationTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const cfg = invitation.config || ({} as Invitation["config"]);

  const primary = cfg.palette?.primary || "#C68F91";
  const accent = cfg.palette?.accent || "#C5A46D";
  const animationsActive = cfg.animationsEnabled !== false && !prefersReducedMotion;
  const safeMapUrl = sanitizeSafeUrl(cfg.googleMapsUrl);

  const displayTitle =
    lang === "si" && cfg.eventTitleSi
      ? cfg.eventTitleSi
      : cfg.eventTitle || (lang === "si" ? "උපන්දින සැමරුම" : "Birthday Celebration");
  const displayPerson =
    lang === "si" && cfg.personNameSi
      ? cfg.personNameSi
      : cfg.personName || (lang === "si" ? "විශේෂ අමුත්තා" : "Guest of Honor");
  const displayMessage =
    lang === "si" && cfg.messageSi
      ? cfg.messageSi
      : cfg.message ||
        (lang === "si"
          ? "මෙම සුන්දර උපන්දින සැමරුම සඳහා අප හා එක්වන ලෙස ආදරයෙන් ආරාධනා කරමු."
          : "Join us for an unforgettable evening of joy, laughter, and celebration.");

  const ageNumber = extractAgeNumber(cfg.ageOrMilestone);
  const photos = Array.isArray(cfg.photos) ? cfg.photos.filter(Boolean) : [];

  const fireConfettiBurst = () => {
    if (!animationsActive) return;
    try {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.55 },
        colors: [primary, accent, "#F6EDE5", "#A66C72", "#FFFCF8"],
      });
    } catch {
      // Ignore confetti errors in restricted environments
    }
  };

  const revealMotion = animationsActive
    ? {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.05 },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
      }
    : {};

  return (
    <div className="relative">
      {animationsActive && <FloatingBalloonsAndSparkles primary={primary} accent={accent} />}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-14 sm:space-y-16">
        {/* SECTION 1: HERO BIRTHDAY CARD */}
        <motion.section
          {...revealMotion}
          className="relative rounded-[2.25rem] border border-[#E7D8CB] bg-[#FFFCF8]/96 p-6 sm:p-12 md:p-14 text-center shadow-[0_28px_70px_-28px_rgba(53,41,35,0.22)] space-y-6 overflow-hidden"
        >
          {/* Decorative inner gold hairline frame */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[1.75rem] border"
            style={{ borderColor: `${accent}45` }}
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-6">
            {/* Header badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6EDE5] border border-[#E7D8CB] text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A66C72]">
              <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{displayTitle}</span>
            </div>

            {/* Interactive Cake + Animated Party Character */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <AnimatedCharacter
                type="birthday"
                size="md"
                primaryColor={primary}
                accentColor={accent}
                animationsEnabled={animationsActive}
              />
              <InteractiveBirthdayCake
                primary={primary}
                accent={accent}
                animationsActive={animationsActive}
                lang={lang}
                onBlowConfetti={fireConfettiBurst}
              />
            </div>

            {/* Milestone Age Medallion + Name */}
            <div className="space-y-3">
              {ageNumber && (
                <div className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] border" style={{ borderColor: `${accent}60`, color: accent, backgroundColor: "#FFFCF8" }}>
                  <span>{lang === "si" ? `සැමරුම් වයස • ${ageNumber}` : `Turning ${ageNumber}`}</span>
                </div>
              )}

              <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.1] text-[#352923]">
                {displayPerson}
              </h1>

              {cfg.ageOrMilestone && (
                <p
                  className="font-serif-luxury italic text-xl sm:text-2xl"
                  style={{ color: primary }}
                >
                  {cfg.ageOrMilestone}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-12 sm:w-20" style={{ backgroundColor: `${accent}60` }} />
              <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
              <span className="h-px w-12 sm:w-20" style={{ backgroundColor: `${accent}60` }} />
            </div>

            {/* Personal Invitation Message */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg leading-relaxed text-[#76645B]">
              {displayMessage}
            </p>

            {/* Quick Interactive Action Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {animationsActive && (
                <button
                  type="button"
                  onClick={fireConfettiBurst}
                  className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#F6EDE5]/80 px-4 py-2 text-xs font-semibold text-[#352923] hover:border-[#C5A46D] transition-colors"
                >
                  <PartyPopper className="w-3.5 h-3.5 text-[#A66C72]" />
                  <span>{lang === "si" ? "සතුටු සැරසිලි!" : "Pop Confetti"}</span>
                </button>
              )}

            </div>

            <MusicPlayer
              musicTrack={cfg.musicTrack}
              musicUrl={cfg.musicUrl}
              musicPlaying={musicPlaying}
              onToggleMusic={onToggleMusic}
              playLabel={lang === "si" ? "සංගීතය වාදනය" : "Play Birthday Music"}
              pauseLabel={lang === "si" ? "සංගීතය නවතන්න" : "Pause Birthday Music"}
              accentColor={accent}
              primaryColor={primary}
            />

            {/* Event Details Grid (DB-driven with graceful fallbacks) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 pt-5 text-left">
              <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/60 p-4 flex items-start gap-3">
                <Calendar className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "දිනය" : "Date"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.eventDate || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Date to be announced")}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/60 p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "වේලාව" : "Time"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.eventTime || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Time to be announced")}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/60 p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "ස්ථානය" : "Venue"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.venueName || (lang === "si" ? "ස්ථානය ළඟදීම" : "Venue details soon")}
                  </p>
                  {cfg.venueAddress && (
                    <p className="text-xs text-[#76645B] mt-0.5">{cfg.venueAddress}</p>
                  )}
                </div>
              </div>
            </div>

            {cfg.dressCode && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] px-5 py-2.5 text-sm text-[#352923]">
                <Shirt className="w-4 h-4 shrink-0" style={{ color: primary }} />
                <span>
                  <strong className="text-[#A66C72]">
                    {lang === "si" ? "ඇඳුම් පැළඳුම්:" : "Dress Code:"}
                  </strong>{" "}
                  {cfg.dressCode}
                </span>
              </div>
            )}

            {safeMapUrl && (
              <div className="pt-1">
                <a
                  href={safeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="touch-manipulation inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-[#FFFCF8] px-6 py-2.5 text-sm font-semibold text-[#352923] hover:bg-[#F6EDE5] transition-colors shadow-sm"
                >
                  <MapPin className="w-4 h-4 text-[#A66C72]" />
                  <span>
                    {lang === "si" ? "Google Maps හි ස්ථානය බලන්න" : "Open Location in Google Maps"}
                  </span>
                </a>
              </div>
            )}
          </div>
        </motion.section>

        {/* SECTION 2: COUNTDOWN */}
        {cfg.countdownEnabled !== false && cfg.eventDate && (
          <motion.section
            {...revealMotion}
            className="rounded-3xl border border-[#E7D8CB] bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5]/65 p-6 sm:p-10 text-center shadow-sm space-y-5"
          >
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-[0.24em] text-[#A66C72] font-semibold">
                {lang === "si" ? "සැමරුම් ඔරලෝසුව" : "Save The Moment"}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
                {lang === "si" ? "සැමරුමට ඉතිරි කාලය" : "Counting Down Together"}
              </h2>
            </div>
            <CountdownTimer
              targetDate={cfg.eventDate}
              targetTime={cfg.eventTime}
              timeZone={cfg.eventTimezone}
              accentColor={accent}
              language={lang}
            />
          </motion.section>
        )}

        {/* SECTION 3: INTERACTIVE PHOTO GALLERY */}
        {photos.length > 0 && (
          <motion.section {...revealMotion}>
            <PhotoGallery
              photos={photos}
              eyebrow={lang === "si" ? "ඡායාරූප එකතුව" : "Birthday Gallery"}
              heading={lang === "si" ? "මතක සටහන් ගැලරිය" : "Cherished Moments"}
              altPrefix={`${displayPerson} birthday memory`}
              openAriaPrefix="Open birthday gallery photo"
              viewerAriaLabel="Birthday photo gallery viewer"
              primaryColor={primary}
              lang={lang}
            />
          </motion.section>
        )}

        {/* SECTION 4: RSVP FORM */}
        {cfg.rsvpEnabled !== false && (
          <motion.section {...revealMotion}>
            <RsvpSection
              invitationId={invitation.id}
              accentColor={accent}
              languageOverride={lang}
              isPreviewOnly={isPreviewOnly}
            />
          </motion.section>
        )}

        {/* SECTION 5: CLOSING NOTE */}
        <motion.footer
          {...revealMotion}
          className="text-center space-y-3 pt-6 border-t border-[#E7D8CB]"
        >
          <p className="font-serif-luxury italic text-xl sm:text-2xl text-[#A66C72]">
            {cfg.closingNote ||
              (lang === "si"
                ? "ඔබගේ පැමිණීම අපට මහත් සතුටකි."
                : "We cannot wait to raise a glass and celebrate this special birthday with you.")}
          </p>
          {!embedded && (
            <p className="text-xs text-[#76645B]">
              Crafted with{" "}
              <Link href="/" className="underline text-[#A66C72] hover:text-[#352923]">
                Moments &amp; Magic
              </Link>
            </p>
          )}
        </motion.footer>
      </div>
    </div>
  );
}
