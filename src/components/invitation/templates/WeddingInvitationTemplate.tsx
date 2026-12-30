"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Clock,
  Heart,
  MapPin,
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

interface WeddingInvitationTemplateProps {
  invitation: Invitation;
  lang: Language;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  embedded?: boolean;
  isPreviewOnly?: boolean;
}

function CornerFloralSvg({
  color,
  accent,
  className = "",
}: {
  color: string;
  accent: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 108 C22 72, 46 38, 108 12"
        stroke={accent}
        strokeWidth="1.4"
        strokeOpacity="0.55"
      />
      <path
        d="M18 96 C26 80, 38 66, 56 58"
        stroke={accent}
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <ellipse cx="42" cy="48" rx="13" ry="5.5" transform="rotate(-38 42 48)" fill={color} fillOpacity="0.32" />
      <ellipse cx="64" cy="30" rx="11" ry="4.5" transform="rotate(-24 64 30)" fill={accent} fillOpacity="0.28" />
      <ellipse cx="26" cy="70" rx="12" ry="5" transform="rotate(-52 26 70)" fill={color} fillOpacity="0.26" />
      <circle cx="34" cy="36" r="11" fill={color} fillOpacity="0.45" />
      <circle cx="30" cy="34" r="6" fill="#FFFCF8" fillOpacity="0.6" />
      <circle cx="35" cy="36" r="3" fill={accent} fillOpacity="0.7" />
      <circle cx="52" cy="22" r="7" fill={color} fillOpacity="0.35" />
      <circle cx="20" cy="54" r="6.5" fill={accent} fillOpacity="0.3" />
    </svg>
  );
}

function InterlockingRingsSvg({ accent, primary }: { accent: string; primary: string }) {
  return (
    <svg viewBox="0 0 120 56" className="w-24 h-11 mx-auto" fill="none" aria-hidden="true">
      <circle cx="46" cy="30" r="18" stroke={accent} strokeWidth="2.5" />
      <circle cx="74" cy="30" r="18" stroke={primary} strokeWidth="2.5" />
      <path d="M58 10 L60 5 L62 10 L67 12 L62 14 L60 19 L58 14 L53 12 Z" fill={accent} opacity="0.85" />
    </svg>
  );
}

function FloatingPetals({ primary, accent }: { primary: string; accent: string }) {
  const petals = [
    { left: "6%", top: "10%", rotate: 24, dur: 6.5, delay: 0 },
    { left: "90%", top: "14%", rotate: -30, dur: 7.2, delay: 0.7 },
    { left: "12%", top: "48%", rotate: 45, dur: 8.0, delay: 1.4, hideMobile: true },
    { left: "86%", top: "52%", rotate: -18, dur: 7.5, delay: 0.4, hideMobile: true },
    { left: "5%", top: "80%", rotate: 15, dur: 6.8, delay: 1.1 },
    { left: "92%", top: "82%", rotate: -40, dur: 7.1, delay: 1.9 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -20, 0],
            x: [0, i % 2 === 0 ? 8 : -8, 0],
            rotate: [p.rotate, p.rotate + 18, p.rotate],
            opacity: [0.22, 0.58, 0.22],
          }}
          transition={{ repeat: Infinity, duration: p.dur, delay: p.delay, ease: "easeInOut" }}
          style={{ left: p.left, top: p.top }}
          className={`absolute ${p.hideMobile ? "hidden sm:block" : "block"}`}
        >
          <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
            <path
              d="M14 2 C22 6, 26 16, 14 26 C2 16, 6 6, 14 2 Z"
              fill={i % 2 === 0 ? "#E6BEBF" : "#E8D5B5"}
              fillOpacity="0.8"
            />
            <path
              d="M14 6 C14 14, 14 18, 14 22"
              stroke={i % 2 === 0 ? primary : accent}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

function SriLankanPoruwaBackdrop({ accent, primary }: { accent: string; primary: string }) {
  return (
    <svg
      viewBox="0 0 360 115"
      className="w-full max-w-md mx-auto opacity-85 select-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Left & Right Palm Fronds */}
      <path d="M24 108 Q32 62 56 44" stroke={accent} strokeWidth="1.4" strokeOpacity="0.55" />
      <path d="M56 44 Q40 42 32 52 M56 44 Q64 36 72 44 M56 44 Q46 32 42 34" stroke={accent} strokeWidth="1.2" strokeOpacity="0.45" />
      <path d="M336 108 Q328 62 304 44" stroke={accent} strokeWidth="1.4" strokeOpacity="0.55" />
      <path d="M304 44 Q320 42 328 52 M304 44 Q296 36 288 44 M304 44 Q314 32 318 34" stroke={accent} strokeWidth="1.2" strokeOpacity="0.45" />

      {/* Traditional Poruwa Pavilion */}
      <path d="M98 34 L180 12 L262 34 Z" fill="#F6EDE5" stroke={accent} strokeWidth="1.5" />
      <path d="M110 34 Q180 44 250 34" stroke={primary} strokeWidth="1.4" strokeDasharray="3 3" />
      <rect x="116" y="34" width="6" height="68" fill="#F6EDE5" stroke={accent} strokeWidth="1.2" />
      <rect x="238" y="34" width="6" height="68" fill="#F6EDE5" stroke={accent} strokeWidth="1.2" />
      <rect x="92" y="102" width="176" height="6" rx="2" fill={accent} fillOpacity="0.35" />

      {/* Brass Oil Lamps (Pahana) */}
      <line x1="76" y1="68" x2="76" y2="104" stroke={accent} strokeWidth="2" />
      <ellipse cx="76" cy="105" rx="7" ry="2.2" fill={accent} />
      <ellipse cx="76" cy="64" rx="2.2" ry="3.8" fill="#F4B942" />
      <line x1="284" y1="68" x2="284" y2="104" stroke={accent} strokeWidth="2" />
      <ellipse cx="284" cy="105" rx="7" ry="2.2" fill={accent} />
      <ellipse cx="284" cy="64" rx="2.2" ry="3.8" fill="#F4B942" />
    </svg>
  );
}

export function WeddingInvitationTemplate({
  invitation,
  lang,
  musicPlaying,
  onToggleMusic,
  embedded = false,
  isPreviewOnly = false,
}: WeddingInvitationTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const cfg = invitation.config || ({} as Invitation["config"]);

  const primary = cfg.palette?.primary || "#C68F91";
  const accent = cfg.palette?.accent || "#C5A46D";
  const animationsActive = cfg.animationsEnabled !== false && !prefersReducedMotion;
  const safeMapUrl = sanitizeSafeUrl(cfg.googleMapsUrl);
  const [heartRevealed, setHeartRevealed] = useState(false);

  const displayTitle =
    lang === "si" && cfg.eventTitleSi
      ? cfg.eventTitleSi
      : cfg.eventTitle || (lang === "si" ? "මංගල ආරාධනාව" : "The Wedding Celebration of");
  const displayPerson =
    lang === "si" && cfg.personNameSi
      ? cfg.personNameSi
      : cfg.personName || (lang === "si" ? "මනාලයා" : "Bride");
  const displayPartner =
    lang === "si" && cfg.partnerNameSi
      ? cfg.partnerNameSi
      : cfg.partnerName || "";
  const displayMessage =
    lang === "si" && cfg.messageSi
      ? cfg.messageSi
      : cfg.message ||
        (lang === "si"
          ? "අප දෙමාපියන්ගේ ආශිර්වාදය මධ්‍යයේ අපගේ විවාහ මංගල උත්සවයට ඔබ සැමට ගෞරවයෙන් ආරාධනා කරමු."
          : "With the blessings of our families, we joyfully invite you to witness our vows and celebrate the beginning of our forever.");

  const photos = Array.isArray(cfg.photos) ? cfg.photos.filter(Boolean) : [];

  // Build dynamic schedule/timeline strictly from DB config fields
  const timelineItems: { label: string; detail: string; icon: "ceremony" | "reception" | "welcome" }[] = [];
  if (cfg.ceremonyDetails) {
    timelineItems.push({
      label: lang === "si" ? "මංගල උත්සවය" : "Wedding Ceremony",
      detail: cfg.ceremonyDetails,
      icon: "ceremony",
    });
  } else if (cfg.eventDate || cfg.eventTime) {
    timelineItems.push({
      label: lang === "si" ? "මංගල උත්සවය" : "Wedding Ceremony",
      detail: [cfg.eventDate, cfg.eventTime, cfg.venueName].filter(Boolean).join(" • "),
      icon: "ceremony",
    });
  }
  if (cfg.receptionDetails) {
    timelineItems.push({
      label: lang === "si" ? "පිළිගැනීමේ උත්සවය" : "Evening Reception",
      detail: cfg.receptionDetails,
      icon: "reception",
    });
  }
  if (timelineItems.length > 0 && cfg.venueName) {
    timelineItems.push({
      label: lang === "si" ? "ආශිර්වාද සහ සැමරුම" : "Venue & Hospitality",
      detail: cfg.venueAddress ? `${cfg.venueName}, ${cfg.venueAddress}` : cfg.venueName,
      icon: "welcome",
    });
  }

  const revealMotion = animationsActive
    ? {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.05 },
        transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
      }
    : {};

  return (
    <div className="relative bg-gradient-to-b from-[#FFFCF8] via-[#FAF2EB]/60 to-[#FFFCF8]">
      {animationsActive && <FloatingPetals primary={primary} accent={accent} />}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-14 sm:space-y-16">
        {/* SECTION 1: LUXURY ARCH WEDDING HERO */}
        <motion.section
          {...revealMotion}
          className="relative rounded-t-[10rem] sm:rounded-t-[16rem] rounded-b-[2rem] border border-[#DFCCB9] bg-[#FFFCF8]/98 px-6 pt-16 pb-10 sm:px-14 sm:pt-24 sm:pb-14 text-center shadow-[0_30px_75px_-30px_rgba(53,41,35,0.22)] space-y-6 overflow-hidden"
        >
          {/* Inner gold hairline arch */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-5 rounded-t-[9rem] sm:rounded-t-[15rem] rounded-b-[1.5rem] border"
            style={{ borderColor: `${accent}50` }}
            aria-hidden="true"
          />

          {/* Floral corners */}
          <CornerFloralSvg
            color={primary}
            accent={accent}
            className="absolute top-2 left-2 w-20 h-20 sm:w-28 sm:h-28 opacity-85"
          />
          <CornerFloralSvg
            color={primary}
            accent={accent}
            className="absolute top-2 right-2 w-20 h-20 sm:w-28 sm:h-28 -scale-x-100 opacity-85"
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-col items-center gap-1">
              <AnimatedCharacter
                type="wedding"
                size="md"
                primaryColor={primary}
                accentColor={accent}
                animationsEnabled={animationsActive}
              />
              <InterlockingRingsSvg accent={accent} primary={primary} />
            </div>

            <p className="text-[10px] uppercase tracking-[0.28em] text-[#76645B] font-semibold">
              {lang === "si" ? "දෙමාපිය ආශිර්වාදයෙන්" : "Together With Our Families"}
            </p>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#A66C72] font-semibold">
              {displayTitle}
            </p>

            {/* Couple Names */}
            <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold tracking-tight text-[#352923] leading-[1.12]">
              <span>{displayPerson}</span>
              {displayPartner && (
                <>
                  <span
                    className="block font-normal italic text-3xl sm:text-5xl my-1.5"
                    style={{ color: accent }}
                  >
                    &amp;
                  </span>
                  <span>{displayPartner}</span>
                </>
              )}
            </h1>

            <div className="flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-14 sm:w-24" style={{ backgroundColor: `${accent}65` }} />
              <Heart className="w-3.5 h-3.5 fill-current" style={{ color: primary }} />
              <span className="h-px w-14 sm:w-24" style={{ backgroundColor: `${accent}65` }} />
            </div>

            {/* Romantic Welcome Message */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg italic font-serif-luxury leading-relaxed text-[#6E5C53]">
              &ldquo;{displayMessage}&rdquo;
            </p>

            <MusicPlayer
              musicTrack={cfg.musicTrack}
              musicUrl={cfg.musicUrl}
              musicPlaying={musicPlaying}
              onToggleMusic={onToggleMusic}
              playLabel={lang === "si" ? "සංගීතය වාදනය" : "Play Wedding Music"}
              pauseLabel={lang === "si" ? "සංගීතය නවතන්න" : "Pause Wedding Music"}
              accentColor={accent}
              primaryColor={primary}
              surfaceColor="#FAF4EE"
            />

            {/* Date, Time, Venue Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/55 p-4 flex items-start gap-3">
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
              <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/55 p-4 flex items-start gap-3">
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
              <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/55 p-4 flex items-start gap-3">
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
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-5 py-2 text-xs sm:text-sm text-[#352923]">
                <Shirt className="w-4 h-4 shrink-0" style={{ color: primary }} />
                <span>
                  <strong className="text-[#A66C72]">
                    {lang === "si" ? "ඇඳුම් පැළඳුම්:" : "Attire:"}
                  </strong>{" "}
                  {cfg.dressCode}
                </span>
              </div>
            )}

            {safeMapUrl && (
              <div>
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

            <div className="pt-2">
              <SriLankanPoruwaBackdrop accent={accent} primary={primary} />
            </div>
          </div>
        </motion.section>

        {/* SECTION 1B: INTERACTIVE GOLDEN HEART DATE REVEAL ("We are getting MARRIED") */}
        <motion.section
          {...revealMotion}
          className="rounded-3xl border border-[#DFCCB9] bg-gradient-to-b from-[#FAF0EE] to-[#FFFCF8] p-8 sm:p-12 text-center shadow-sm space-y-5"
        >
          <p className="font-serif-luxury italic text-2xl sm:text-3xl text-[#A66C72]">
            {lang === "si" ? "අපි විවාහ වෙමු" : "We are getting"}
          </p>
          <h2 className="font-serif-luxury text-3xl sm:text-5xl font-semibold tracking-[0.14em] uppercase text-[#352923]">
            {lang === "si" ? "මංගල දිනය" : "Married"}
          </h2>
          <p className="text-xs uppercase tracking-[0.22em] text-[#76645B] max-w-md mx-auto leading-relaxed">
            {lang === "si"
              ? "අපගේ සතුට බෙදාගැනීමට ඔබ සැමට ආදරයෙන් ආරාධනා"
              : "You are warmly invited to celebrate this milestone with us"}
          </p>

          <button
            type="button"
            onClick={() => setHeartRevealed((r) => !r)}
            className="touch-manipulation group relative mx-auto flex items-center justify-center w-56 h-52 focus:outline-none"
            aria-label="Tap golden heart to reveal wedding date"
          >
            <svg viewBox="0 0 200 185" className="w-full h-full drop-shadow-md" fill="none">
              <path
                d="M100 168 C100 168 18 118 18 60 C18 30 42 12 68 12 C84 12 96 22 100 32 C104 22 116 12 132 12 C158 12 182 30 182 60 C182 118 100 168 100 168 Z"
                fill={heartRevealed ? "#FFFCF8" : "#E8CFA0"}
                stroke={accent}
                strokeWidth="4"
                className="transition-colors duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
              {heartRevealed ? (
                <>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#A66C72] font-semibold">
                    {lang === "si" ? "සුභ මොහොත" : "Save The Date"}
                  </span>
                  <span className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#352923] mt-1">
                    {cfg.eventDate || "Date TBA"}
                  </span>
                  {cfg.eventTime && (
                    <span className="text-xs text-[#76645B] mt-0.5">{cfg.eventTime}</span>
                  )}
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-[#352923] mb-1.5 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#352923]">
                    {lang === "si" ? "දිනය බැලීමට ස්පර්ශ කරන්න" : "Tap To Reveal Date"}
                  </span>
                </>
              )}
            </div>
          </button>
        </motion.section>

        {/* SECTION 2: WEDDING SCHEDULE / TIMELINE */}
        {timelineItems.length > 0 && (
          <motion.section
            {...revealMotion}
            className="rounded-3xl border border-[#DFCCB9] bg-[#FFFCF8]/95 p-6 sm:p-10 shadow-sm space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
                {lang === "si" ? "උත්සව පෙළගැස්ම" : "Order of Events"}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
                {lang === "si" ? "මංගල කාලසටහන" : "Wedding Day Timeline"}
              </h2>
            </div>

            <div className="relative max-w-2xl mx-auto pl-7 sm:pl-9 space-y-6">
              <div
                className="absolute left-[11px] sm:left-[15px] top-2 bottom-2 w-px"
                style={{ backgroundColor: `${accent}65` }}
                aria-hidden="true"
              />
              {timelineItems.map((item, idx) => (
                <div key={idx} className="relative rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/45 p-4 sm:p-5">
                  <span
                    className="absolute -left-[29px] sm:-left-[33px] top-5 w-6 h-6 rounded-full border-2 border-[#FFFCF8] flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: idx === 0 ? accent : primary }}
                  >
                    {item.icon === "ceremony" ? (
                      <Heart className="w-3 h-3 text-[#FFFCF8] fill-current" />
                    ) : item.icon === "reception" ? (
                      <Sparkles className="w-3 h-3 text-[#FFFCF8]" />
                    ) : (
                      <MapPin className="w-3 h-3 text-[#FFFCF8]" />
                    )}
                  </span>
                  <h3 className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#352923]">
                    {item.label}
                  </h3>
                  <p className="text-sm text-[#76645B] mt-1">{item.detail}</p>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* SECTION 3: WEDDING COUNTDOWN */}
        {cfg.countdownEnabled !== false && cfg.eventDate && (
          <motion.section
            {...revealMotion}
            className="rounded-3xl border border-[#DFCCB9] bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5]/65 p-6 sm:p-10 text-center shadow-sm space-y-5"
          >
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
                {lang === "si" ? "සදාකාලික ගමන" : "Until Forever Begins"}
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

        {/* SECTION 4: COUPLE PHOTO GALLERY */}
        {photos.length > 0 && (
          <motion.section {...revealMotion}>
            <PhotoGallery
              photos={photos}
              eyebrow={lang === "si" ? "ආදරණීය මතක" : "Our Story in Frames"}
              heading={lang === "si" ? "මතක සටහන් ගැලරිය" : "Wedding Gallery"}
              altPrefix={`${displayPerson} wedding photo`}
              openAriaPrefix="Open wedding gallery photo"
              viewerAriaLabel="Wedding photo gallery viewer"
              primaryColor={primary}
              borderColor="#DFCCB9"
              lang={lang}
            />
          </motion.section>
        )}

        {/* SECTION 5: RSVP */}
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

        {/* SECTION 6: ROMANTIC CLOSING */}
        <motion.footer
          {...revealMotion}
          className="text-center space-y-3 pt-6 border-t border-[#DFCCB9]"
        >
          <p className="font-serif-luxury italic text-xl sm:text-2xl text-[#A66C72]">
            {cfg.closingNote ||
              (lang === "si"
                ? "ඔබගේ පැමිණීම සහ ආශිර්වාදය අපට මහත් ශක්තියකි."
                : "Your presence and blessings are the greatest gift we could ask for.")}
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
