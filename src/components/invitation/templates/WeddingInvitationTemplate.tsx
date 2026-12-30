"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Heart,
  MapPin,
  Share2,
  Shirt,
  Sparkles,
} from "lucide-react";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";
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

  const primary = cfg.palette?.primary || "#C68F91";
  const accent = cfg.palette?.accent || "#C5A46D";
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
        background:
          "radial-gradient(circle at 20% 10%, #FAF0ED 0%, #FFFCF8 45%, #F6ECE9 100%)",
      }}
    >
      {animationsActive && <FloatingPetals primary={primary} accent={accent} />}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-12 sm:space-y-16">
        {/* SECTION 1: BLUSH-IVORY EDITORIAL HERO WITH PORUWA PAVILION & COUNTDOWN */}
        <motion.section
          {...revealMotion}
          className="relative rounded-[2.25rem] border border-[#E2CEBF] bg-gradient-to-b from-[#FAF0EE] via-[#FFFCF8] to-[#FBF3F0] px-5 pt-12 pb-8 sm:px-12 sm:pt-16 sm:pb-12 text-center shadow-[0_28px_75px_-30px_rgba(92,62,56,0.22)] overflow-hidden"
        >
          {/* Delicate Watercolor Orchid Corner Artwork */}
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

          {/* Inner Champagne Gold Hairline Frame */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[1.85rem] border"
            style={{ borderColor: `${accent}48` }}
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            {/* Top Ornamental Header */}
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.3em] text-[#76645B]">
              {lang === "si" ? "දෙමාපිය ආශිර්වාදය මධ්‍යයේ" : "Together With Our Families"}
            </p>

            {/* Couple Names */}
            <div className="space-y-1.5 py-1">
              <h1 className="font-serif-luxury text-4xl sm:text-6xl font-medium tracking-[0.06em] uppercase text-[#352923] leading-[1.12]">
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
                  <p className="font-serif-luxury text-4xl sm:text-6xl font-medium tracking-[0.06em] uppercase text-[#352923] leading-[1.12]">
                    {displayPartner}
                  </p>
                </>
              )}
            </div>

            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#A66C72]">
              {displayTitle}
            </p>

            <div className="flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-12 sm:w-20" style={{ backgroundColor: `${accent}65` }} />
              <Heart className="w-3.5 h-3.5 fill-current" style={{ color: primary }} />
              <span className="h-px w-12 sm:w-20" style={{ backgroundColor: `${accent}65` }} />
            </div>

            {/* Watercolor Sri Lankan Kandyan Poruwa Pavilion Scene */}
            <div className="relative mx-auto max-w-2xl pt-2">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wedding/poruwa-pavilion.png"
                  alt="Traditional Sri Lankan Kandyan Wedding Poruwa Pavilion"
                  className="w-full h-auto mx-auto rounded-2xl select-none"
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
              </div>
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

        {/* SECTION 7: SHARE INVITATION & ROMANTIC CLOSING */}
        <motion.footer
          {...revealMotion}
          className="text-center space-y-5 pt-8 pb-4 border-t border-[#E2CEBF]"
        >
          <p className="font-serif-luxury italic text-xl sm:text-2xl text-[#A66C72] max-w-xl mx-auto">
            {cfg.closingNote ||
              (lang === "si"
                ? "ඔබගේ පැමිණීම සහ ආශිර්වාදය අපට මහත් ශක්තියකි."
                : "Your presence and blessings are the greatest gift we could ask for.")}
          </p>

          <div>
            <button
              type="button"
              onClick={handleShare}
              className="touch-manipulation inline-flex items-center gap-2 rounded-full border border-[#DFCCB9] bg-[#FFFCF8] px-6 py-2.5 text-sm font-semibold text-[#352923] hover:border-[#C5A46D] hover:bg-[#FAF3EE] transition-colors shadow-sm"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#A66C72]" />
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
