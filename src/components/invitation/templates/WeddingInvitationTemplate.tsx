"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Heart,
  MapPin,
  Share2,
  Shirt,
  Sparkles,
} from "lucide-react";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";
import { getSignatureTheme } from "@/lib/templates/signature-themes";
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

function FloatingPetals({ primary, accent }: { primary: string; accent: string }) {
  const petals = [
    { left: "5%", top: "12%", rotate: 22, dur: 6.8, delay: 0 },
    { left: "91%", top: "15%", rotate: -28, dur: 7.4, delay: 0.6 },
    { left: "10%", top: "48%", rotate: 42, dur: 8.1, delay: 1.3, hideMobile: true },
    { left: "87%", top: "52%", rotate: -18, dur: 7.5, delay: 0.4, hideMobile: true },
    { left: "6%", top: "82%", rotate: 16, dur: 7.0, delay: 1.1 },
    { left: "91%", top: "80%", rotate: -38, dur: 7.2, delay: 1.8 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -18, 0],
            x: [0, i % 2 === 0 ? 8 : -8, 0],
            rotate: [p.rotate, p.rotate + 16, p.rotate],
            opacity: [0.22, 0.56, 0.22],
          }}
          transition={{ repeat: Infinity, duration: p.dur, delay: p.delay, ease: "easeInOut" }}
          style={{ left: p.left, top: p.top }}
          className={`absolute ${p.hideMobile ? "hidden sm:block" : "block"}`}
        >
          <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
            <path
              d="M14 2 C22 6, 26 16, 14 26 C2 16, 6 6, 14 2 Z"
              fill={i % 2 === 0 ? "#E6BEBF" : "#E8D5B5"}
              fillOpacity="0.78"
            />
            <path
              d="M14 6 C14 14, 14 18, 14 22"
              stroke={i % 2 === 0 ? primary : accent}
              strokeOpacity="0.32"
              strokeWidth="1"
            />
          </svg>
        </motion.div>
      ))}
    </div>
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
  const sigTheme = getSignatureTheme(cfg.designSlug);

  const primary = sigTheme?.primary || cfg.palette?.primary || "#C68F91";
  const accent = sigTheme?.accent || cfg.palette?.accent || "#C5A46D";
  const pageBg = sigTheme?.bg || "#FAF0ED";
  const cardBg = sigTheme?.cardBg || "#FFFCF8";
  const inkText = sigTheme?.text || "#352923";
  const mutedText = sigTheme?.muted || "#76645B";
  const borderCol = sigTheme?.border || "#E2CEBF";
  const heroArt = sigTheme?.heroImage || "/images/wedding/poruwa-pavilion.png";
  const showOrchids = sigTheme ? Boolean(sigTheme.showOrchidCorners) : true;
  const animationsActive = cfg.animationsEnabled !== false && !prefersReducedMotion;
  const safeMapUrl = sanitizeSafeUrl(cfg.googleMapsUrl);
  const [heartRevealed, setHeartRevealed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const displayTitle =
    lang === "si" && cfg.eventTitleSi
      ? cfg.eventTitleSi
      : cfg.eventTitle || (lang === "si" ? "මංගල ආරාධනාව" : "Joyfully Invite You To Our Wedding");
  const displayPerson =
    lang === "si" && cfg.personNameSi
      ? cfg.personNameSi
      : cfg.personName || (lang === "si" ? "මනාලයා" : "Bride");
  const displayPartner =
    lang === "si" && cfg.partnerNameSi ? cfg.partnerNameSi : cfg.partnerName || "";
  const displayMessage =
    lang === "si" && cfg.messageSi
      ? cfg.messageSi
      : cfg.message ||
        (lang === "si"
          ? "අප දෙමාපියන්ගේ ආශිර්වාදය මධ්‍යයේ අපගේ විවාහ මංගල උත්සවයට ඔබ සැමට ගෞරවයෙන් ආරාධනා කරමු."
          : "With the blessings of our families, we joyfully invite you to witness our vows and celebrate the beginning of our forever.");

  const photos = Array.isArray(cfg.photos) ? cfg.photos.filter(Boolean) : [];

  // Dynamic schedule/timeline built strictly from DB fields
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
      label: lang === "si" ? "ස්ථානය සහ ආගන්තුක සත්කාරය" : "Venue & Hospitality",
      detail: cfg.venueAddress ? `${cfg.venueName}, ${cfg.venueAddress}` : cfg.venueName,
      icon: "welcome",
    });
  }

  const handleAddToCalendar = () => {
    const cleanDate = (cfg.eventDate || "2027-08-24").replace(/-/g, "");
    const title = `${displayPerson}${displayPartner ? ` & ${displayPartner}` : ""} — Wedding Celebration`;
    const location = [cfg.venueName, cfg.venueAddress].filter(Boolean).join(", ");
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Moments & Magic//Wedding Invitation//EN",
      "BEGIN:VEVENT",
      `DTSTART;VALUE=DATE:${cleanDate}`,
      `DTEND;VALUE=DATE:${cleanDate}`,
      `SUMMARY:${title.replace(/[,;]/g, " ")}`,
      `DESCRIPTION:${displayMessage.replace(/[\r\n]+/g, " ").replace(/[,;]/g, " ")}`,
      `LOCATION:${location.replace(/[,;]/g, " ")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(displayPerson || "wedding").toLowerCase().replace(/\s+/g, "-")}-wedding.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loveStorySteps = [
    {
      title: lang === "si" ? "අපි මුලින්ම හමුවුණු දවස" : "How We Met",
      subtitle: lang === "si" ? "පළමු හමුව" : "The First Chapter",
      desc:
        lang === "si"
          ? "අහම්බෙන් ඇතිවූ සිනහවක්, කෙටි කතාබහක් සහ ජීවිත කාලයම බැඳුණු ලස්සන ආරම්භයක්."
          : "A chance conversation, warm smiles, and the quiet beginning of something unforgettable.",
    },
    {
      title: lang === "si" ? "අපේ පළමු මතකය" : "Our First Memory",
      subtitle: lang === "si" ? "ආදරණීය මොහොත" : "Growing Together",
      desc:
        lang === "si"
          ? "හැම සිනහවක්ම, ගමනක්ම සහ ආදරණීය මොහොතක්ම අපව තව තවත් ළං කළා."
          : "Through shared laughter, quiet evenings, and joyful journeys, our hearts found home.",
    },
    {
      title: lang === "si" ? "විවාහ යෝජනාව" : "The Proposal",
      subtitle: lang === "si" ? "සදාකාලික පොරොන්දුව" : "A Forever Promise",
      desc:
        lang === "si"
          ? "දෙමාපිය ආශිර්වාදය සහ ආදරය මැද සදාකාලික ගමනකට අපි පොරොන්දු වුණා."
          : "Surrounded by love and blessings, we promised to walk every tomorrow side by side.",
    },
    {
      title: lang === "si" ? "අපේ මංගල දිනය" : "Our Wedding Day",
      subtitle: cfg.eventDate || (lang === "si" ? "සුභ මොහොත" : "Save The Date"),
      desc:
        lang === "si"
          ? "ඔබ සැමගේ ආශිර්වාදය මැද අපේ ජීවිතයේ ලස්සනම පරිච්ඡේදය ආරම්භ වෙනවා."
          : "With the blessings of our families, we begin our forever — honored to celebrate with you.",
    },
  ];

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (!shareUrl) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${displayPerson}${displayPartner ? ` & ${displayPartner}` : ""} — Wedding Invitation`,
          text: displayMessage,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const revealMotion = animationsActive
    ? {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.06 },
        transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
      }
    : {};

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{
        background: sigTheme
          ? `linear-gradient(180deg, ${pageBg} 0%, ${cardBg} 50%, ${pageBg} 100%)`
          : "radial-gradient(circle at 20% 10%, #FAF0ED 0%, #FFFCF8 45%, #F6ECE9 100%)",
        color: inkText,
      }}
    >
      {animationsActive && <FloatingPetals primary={primary} accent={accent} />}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-12 sm:space-y-16">
        {/* SECTION 1: UNIQUE DESIGN HERO WITH CENTERPIECE ARTWORK & COUNTDOWN */}
        <motion.section
          {...revealMotion}
          className="relative rounded-[2.25rem] border px-5 pt-12 pb-8 sm:px-12 sm:pt-16 sm:pb-12 text-center shadow-[0_28px_75px_-30px_rgba(48,35,42,0.22)] overflow-hidden"
          style={{
            borderColor: borderCol,
            background: `linear-gradient(180deg, ${pageBg} 0%, ${cardBg} 45%, ${cardBg} 100%)`,
          }}
        >
          {/* Delicate Watercolor Orchid Corner Artwork (only when theme uses orchids) */}
          {showOrchids && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/watercolor-orchid-corner.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-0 left-0 w-28 sm:w-44 opacity-85"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/watercolor-orchid-corner.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-0 right-0 w-28 sm:w-44 -scale-x-100 opacity-85"
              />
            </>
          )}

          {/* Inner Gold Hairline Frame + Corner Diamond Ornaments */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[1.85rem] border"
            style={{ borderColor: `${accent}60` }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[1.6rem] border border-dashed"
            style={{ borderColor: `${accent}35` }}
            aria-hidden="true"
          />

          {/* Subtle Cinema Spotlight & Rising Golden Motes inside Hero */}
          {animationsActive && (
            <>
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[480px] sm:h-[480px] rounded-full blur-3xl opacity-30"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {["14%", "32%", "52%", "70%", "86%"].map((left, idx) => (
                  <span
                    key={left}
                    className="animate-cinema-ember absolute bottom-0 rounded-full"
                    style={
                      {
                        left,
                        width: idx % 2 === 0 ? 5 : 4,
                        height: idx % 2 === 0 ? 5 : 4,
                        backgroundColor: accent,
                        boxShadow: `0 0 10px ${accent}`,
                        animationDelay: `${idx * 0.9}s`,
                        animationDuration: `${5.8 + idx * 0.45}s`,
                        "--ember-x": idx % 2 === 0 ? "18px" : "-18px",
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            </>
          )}

          <div className="relative z-10 space-y-5">
            {/* Top Ornamental Header */}
            <p
              className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.3em]"
              style={{ color: mutedText }}
            >
              {sigTheme?.eyebrow ||
                (lang === "si" ? "දෙමාපිය ආශිර්වාදය මධ්‍යයේ" : "Together With Our Families")}
            </p>

            {/* Couple Names */}
            <div className="space-y-1.5 py-1">
              <h1
                className="font-serif-luxury text-4xl sm:text-6xl font-medium tracking-[0.06em] uppercase leading-[1.12]"
                style={{ color: primary }}
              >
                {displayPerson}
              </h1>
              {displayPartner && (
                <>
                  <p
                    className="font-serif-luxury italic text-3xl sm:text-4xl leading-none py-1"
                    style={{ color: accent }}
                  >
                    &amp;
                  </p>
                  <p
                    className="font-serif-luxury text-4xl sm:text-6xl font-medium tracking-[0.06em] uppercase leading-[1.12]"
                    style={{ color: primary }}
                  >
                    {displayPartner}
                  </p>
                </>
              )}
            </div>

            <p
              className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em]"
              style={{ color: accent }}
            >
              {displayTitle}
            </p>

            <div className="flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-12 sm:w-20" style={{ backgroundColor: `${accent}65` }} />
              <Heart className="w-3.5 h-3.5 fill-current" style={{ color: primary }} />
              <span className="h-px w-12 sm:w-20" style={{ backgroundColor: `${accent}65` }} />
            </div>

            {/* Unique Theme Centerpiece Artwork with Rotating Golden Halo */}
            <div className="relative mx-auto max-w-xl pt-3">
              {animationsActive && sigTheme?.slug === "kandyan-mandala-crest" && (
                <svg
                  viewBox="0 0 360 360"
                  className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] sm:w-[420px] sm:h-[420px] opacity-65 animate-mandala-spin"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="180" cy="180" r="168" stroke={accent} strokeWidth="1" strokeDasharray="4 6" />
                  <circle cx="180" cy="180" r="154" stroke={primary} strokeWidth="0.75" strokeOpacity="0.4" />
                  {Array.from({ length: 12 }).map((_, i) => (
                    <g key={i} transform={`rotate(${i * 30} 180 180)`}>
                      <circle cx="180" cy="12" r="3" fill={accent} />
                    </g>
                  ))}
                </svg>
              )}
              <motion.div
                initial={animationsActive ? { opacity: 0, scale: 0.9, y: 12 } : undefined}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroArt}
                  alt={sigTheme?.label || "Traditional Sri Lankan Kandyan Wedding Poruwa Pavilion"}
                  className={`w-full h-auto mx-auto select-none ${
                    sigTheme?.slug === "kandyan-mandala-crest"
                      ? "max-w-[310px] sm:max-w-[350px] rounded-full p-2 bg-gradient-to-br from-[#F5D99F] via-[#C6A15B] to-[#7A1E34] shadow-[0_26px_65px_-20px_rgba(92,22,40,0.42)]"
                      : sigTheme && heroArt !== "/images/wedding/poruwa-pavilion.png"
                        ? "max-w-[380px] rounded-2xl shadow-[0_24px_55px_-20px_rgba(48,35,42,0.32)] border-2 border-[#C6A15B]/60"
                        : "rounded-2xl"
                  }`}
                />

                {/* Overlaid 4-card Countdown Timer Strip across bottom of Poruwa scene */}
                {cfg.countdownEnabled !== false && cfg.eventDate && (
                  <div className="relative sm:absolute sm:inset-x-4 sm:-bottom-5 mt-3 sm:mt-0 rounded-2xl border border-[#E7D8CB]/90 bg-[#FFFCF8]/92 backdrop-blur-md px-3 py-3 sm:px-5 sm:py-4 shadow-[0_14px_34px_-16px_rgba(53,41,35,0.28)]">
                    <CountdownTimer
                      targetDate={cfg.eventDate}
                      targetTime={cfg.eventTime}
                      timeZone={cfg.eventTimezone}
                      accentColor={accent}
                      language={lang}
                    />
                  </div>
                )}
              </motion.div>
            </div>

            {/* Romantic Message & Music Player */}
            <div className="pt-4 sm:pt-10 max-w-2xl mx-auto space-y-5">
              <p className="text-base sm:text-lg italic font-serif-luxury leading-relaxed text-[#6E5C53]">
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
            </div>
          </div>
        </motion.section>

        {/* SECTION 2: INTERACTIVE GOLDEN HEART DATE REVEAL */}
        <motion.section
          {...revealMotion}
          className="relative rounded-[2rem] border border-[#E2CEBF] bg-gradient-to-b from-[#FAF0EE] to-[#FFFCF8] p-8 sm:p-12 text-center shadow-sm space-y-5 overflow-hidden"
        >
          <p className="font-serif-luxury italic text-2xl sm:text-3xl text-[#A66C72]">
            {lang === "si" ? "අපි විවාහ වෙමු" : "We are getting"}
          </p>
          <h2 className="font-serif-luxury text-3xl sm:text-5xl font-semibold tracking-[0.16em] uppercase text-[#352923]">
            {lang === "si" ? "මංගල දිනය" : "Married"}
          </h2>
          <p className="text-xs uppercase tracking-[0.22em] text-[#76645B] max-w-md mx-auto leading-relaxed">
            {lang === "si"
              ? "අපගේ සුභ දිනය බැලීමට රන් හදවත ස්පර්ශ කරන්න"
              : "You are warmly invited to celebrate this milestone with us"}
          </p>

          <button
            type="button"
            onClick={() => setHeartRevealed((r) => !r)}
            className="touch-manipulation group relative mx-auto flex items-center justify-center w-56 h-52 sm:w-64 sm:h-56 focus:outline-none"
            aria-label="Tap golden heart to reveal wedding date"
          >
            <svg viewBox="0 0 200 185" className="w-full h-full drop-shadow-md transition-transform duration-300 group-hover:scale-105" fill="none">
              <defs>
                <linearGradient id="goldHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={heartRevealed ? "#FFFCF8" : "#F3DFB7"} />
                  <stop offset="50%" stopColor={heartRevealed ? "#FAF3EC" : "#E1C082"} />
                  <stop offset="100%" stopColor={heartRevealed ? "#FFFCF8" : "#C5A46D"} />
                </linearGradient>
              </defs>
              <path
                d="M100 168 C100 168 18 118 18 60 C18 30 42 12 68 12 C84 12 96 22 100 32 C104 22 116 12 132 12 C158 12 182 30 182 60 C182 118 100 168 100 168 Z"
                fill="url(#goldHeartGrad)"
                stroke={accent}
                strokeWidth="4"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
              {heartRevealed ? (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.86 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center"
                >
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#A66C72] font-semibold">
                    {lang === "si" ? "සුභ මොහොත" : "Save The Date"}
                  </span>
                  <span className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#352923] mt-1">
                    {cfg.eventDate || (lang === "si" ? "දිනය ළඟදීම" : "Date TBA")}
                  </span>
                  {cfg.eventTime && (
                    <span className="text-xs text-[#76645B] mt-0.5">{cfg.eventTime}</span>
                  )}
                </motion.div>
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

        {/* SECTION 3: EVENT DETAILS (DATE, TIME, VENUE, ATTIRE, MAPS) */}
        <motion.section
          {...revealMotion}
          className="rounded-[2rem] border border-[#E2CEBF] bg-[#FFFCF8]/95 p-6 sm:p-10 shadow-sm space-y-6"
        >
          <div className="text-center space-y-1">
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
              {lang === "si" ? "විස්තර" : "Celebration Details"}
            </span>
            <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
              {lang === "si" ? "දිනය, වේලාව සහ ස්ථානය" : "When & Where"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="rounded-2xl border border-[#E7D8CB] bg-[#FAF3EE]/65 p-5 flex items-start gap-3">
              <Calendar className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                  {lang === "si" ? "දිනය" : "Date"}
                </p>
                <p className="font-semibold text-sm text-[#352923] mt-0.5">
                  {cfg.eventDate || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Date to be announced")}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#E7D8CB] bg-[#FAF3EE]/65 p-5 flex items-start gap-3">
              <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                  {lang === "si" ? "වේලාව" : "Time"}
                </p>
                <p className="font-semibold text-sm text-[#352923] mt-0.5">
                  {cfg.eventTime || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Time to be announced")}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-[#E7D8CB] bg-[#FAF3EE]/65 p-5 flex items-start gap-3">
              <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                  {lang === "si" ? "ස්ථානය" : "Venue"}
                </p>
                <p className="font-semibold text-sm text-[#352923] mt-0.5">
                  {cfg.venueName || (lang === "si" ? "ස්ථානය ළඟදීම" : "Venue details soon")}
                </p>
                {cfg.venueAddress && (
                  <p className="text-xs text-[#76645B] mt-0.5 leading-relaxed">{cfg.venueAddress}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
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
              <a
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="touch-manipulation inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-[#FFFCF8] px-6 py-2.5 text-sm font-semibold text-[#352923] hover:bg-[#F6EDE5] transition-colors shadow-sm"
              >
                <MapPin className="w-4 h-4 text-[#A66C72]" />
                <span>
                  {lang === "si" ? "Google Maps හි ස්ථානය බලන්න" : "Get Directions (Google Maps)"}
                </span>
              </a>
            )}

            {cfg.eventDate && (
              <button
                type="button"
                onClick={handleAddToCalendar}
                className="touch-manipulation inline-flex items-center gap-2 rounded-full bg-[#8D3155] text-[#FFF9F8] px-6 py-2.5 text-sm font-semibold hover:bg-[#A83D65] transition-colors shadow-sm"
              >
                <CalendarPlus className="w-4 h-4 text-[#E8CFA0]" />
                <span>{lang === "si" ? "දින දර්ශනයට එක් කරන්න" : "Add to Calendar"}</span>
              </button>
            )}
          </div>
        </motion.section>

        {/* SECTION 3B: OUR LOVE STORY TIMELINE */}
        <motion.section
          {...revealMotion}
          className="rounded-[2rem] border border-[#E2CEBF] bg-gradient-to-b from-[#FFFCF8] to-[#FAF1EE] p-6 sm:p-10 shadow-sm space-y-6"
        >
          <div className="text-center space-y-1">
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
              {lang === "si" ? "අපේ ආදර කතාව" : "Our Journey"}
            </span>
            <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
              {lang === "si" ? "අපගේ ආදර කතාව" : "Our Love Story"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {loveStorySteps.map((step, idx) => (
              <motion.div
                key={step.title}
                initial={animationsActive ? { opacity: 0, y: 16 } : undefined}
                whileInView={animationsActive ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="rounded-2xl border border-[#E7D8CB] bg-[#FFFFFF]/95 p-5 space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C5A46D]">
                    {step.subtitle}
                  </span>
                  <Heart className="w-3.5 h-3.5 fill-current text-[#C68F91]" />
                </div>
                <h3 className="font-serif-luxury text-lg font-semibold text-[#352923]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#76645B] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 4: WEDDING CEREMONY & RECEPTION TIMELINE */}
        {timelineItems.length > 0 && (
          <motion.section
            {...revealMotion}
            className="rounded-[2rem] border border-[#E2CEBF] bg-[#FFFCF8]/95 p-6 sm:p-10 shadow-sm space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
                {lang === "si" ? "උත්සව පෙළගැස්ම" : "Order of Events"}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
                {lang === "si" ? "මංගල කාලසටහන" : "Ceremony & Reception"}
              </h2>
            </div>

            <div className="relative max-w-2xl mx-auto pl-7 sm:pl-9 space-y-5">
              <div
                className="absolute left-[11px] sm:left-[15px] top-2 bottom-2 w-px"
                style={{ backgroundColor: `${accent}65` }}
                aria-hidden="true"
              />
              {timelineItems.map((item, idx) => (
                <div
                  key={idx}
                  className="relative rounded-2xl border border-[#E7D8CB] bg-[#FAF3EE]/55 p-4 sm:p-5"
                >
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

        {/* SECTION 5: COUPLE PHOTO GALLERY */}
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

        {/* SECTION 6: RSVP */}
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

        {/* SECTION 7: ROYAL CLOSING SCENE WITH KANDYAN BRIDE & GROOM */}
        <motion.footer
          {...revealMotion}
          className="relative rounded-[2.25rem] border border-[#E2CEBF] bg-gradient-to-b from-[#FAF0EE] via-[#FFFCF8] to-[#F6ECE7] px-6 py-10 sm:p-12 text-center space-y-5 overflow-hidden shadow-sm"
        >
          {/* Corner Watercolor Orchids */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding/watercolor-orchid-corner.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-0 w-24 sm:w-32 opacity-75"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding/watercolor-orchid-corner.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 right-0 w-24 sm:w-32 -scale-x-100 opacity-75"
          />

          <div className="relative z-10 flex items-end justify-center gap-1 sm:gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/kandyan-groom-walk.png"
              alt="Kandyan Groom"
              loading="lazy"
              className="w-24 h-32 sm:w-28 sm:h-36 object-contain object-bottom drop-shadow-md"
            />
            <Heart className="w-5 h-5 fill-current text-[#C6537B] mb-20 animate-pulse" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/kandyan-bride-walk.png"
              alt="Kandyan Bride"
              loading="lazy"
              className="w-24 h-32 sm:w-32 sm:h-36 object-contain object-bottom drop-shadow-md"
            />
          </div>

          <p className="relative z-10 font-serif-luxury italic text-xl sm:text-2xl text-[#8D3155] max-w-xl mx-auto">
            {cfg.closingNote ||
              (lang === "si"
                ? "ඔබගේ පැමිණීම සහ ආශිර්වාදය අපට මහත් ශක්තියකි."
                : "Your presence and blessings are the greatest gift we could ask for.")}
          </p>

          <p className="relative z-10 text-xs uppercase tracking-[0.26em] text-[#C5A46D] font-semibold">
            {displayPerson}
            {displayPartner ? ` & ${displayPartner}` : ""}
          </p>

          <div className="relative z-10 pt-1">
            <button
              type="button"
              onClick={handleShare}
              className="touch-manipulation inline-flex items-center gap-2 rounded-full border border-[#DFCCB9] bg-[#FFFFFF] px-6 py-2.5 text-sm font-semibold text-[#352923] hover:border-[#C5A46D] hover:bg-[#FAF3EE] transition-colors shadow-sm"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#C6537B]" />
                  <span>{lang === "si" ? "ලින්ක් එක කොපි විය" : "Invitation Link Copied"}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#C5A46D]" />
                  <span>{lang === "si" ? "ආරාධනාව බෙදාගන්න" : "Share Invitation"}</span>
                </>
              )}
            </button>
          </div>

          {!embedded && (
            <p className="relative z-10 text-xs text-[#76645B]">
              Crafted with{" "}
              <Link href="/" className="underline text-[#8D3155] hover:text-[#352923]">
                Moments &amp; Magic
              </Link>
            </p>
          )}
        </motion.footer>
      </div>
    </div>
  );
}
