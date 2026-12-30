"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Clock,
  Heart,
  MapPin,
  Shirt,
  Sparkles,
  Wine,
} from "lucide-react";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";
import { AnimatedCharacter } from "@/components/invitation/AnimatedCharacter";
import { CountdownTimer } from "@/components/invitation/CountdownTimer";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { PhotoGallery } from "@/components/invitation/PhotoGallery";
import { RsvpSection } from "@/components/invitation/RsvpSection";
import type { Invitation, Language } from "@/types/database";

interface AnniversaryInvitationTemplateProps {
  invitation: Invitation;
  lang: Language;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  embedded?: boolean;
  isPreviewOnly?: boolean;
}

function RoseBotanicalCorner({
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
      viewBox="0 0 110 110"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 96 C26 68, 52 36, 98 12"
        stroke={goldColor}
        strokeWidth="1.3"
        strokeOpacity="0.55"
      />
      <ellipse cx="44" cy="46" rx="12" ry="5" transform="rotate(-35 44 46)" fill={roseColor} fillOpacity="0.28" />
      <ellipse cx="66" cy="28" rx="10" ry="4.5" transform="rotate(-22 66 28)" fill={goldColor} fillOpacity="0.25" />
      <circle cx="30" cy="34" r="11" fill={roseColor} fillOpacity="0.4" />
      <circle cx="30" cy="34" r="6" fill="#FFFCF8" fillOpacity="0.6" />
      <circle cx="30" cy="34" r="2.8" fill={roseColor} fillOpacity="0.85" />
      <circle cx="48" cy="20" r="6" fill={roseColor} fillOpacity="0.3" />
    </svg>
  );
}

function ChampagneToastCrest({ accent, primary }: { accent: string; primary: string }) {
  return (
    <svg viewBox="0 0 120 64" className="w-24 h-12 mx-auto" fill="none" aria-hidden="true">
      {/* Left flute */}
      <path d="M40 14 L52 14 L49 36 Q46 42 46 42 Q43 42 43 36 Z" fill="#F5DFC0" stroke={accent} strokeWidth="1.8" />
      <line x1="46" y1="42" x2="46" y2="56" stroke={accent} strokeWidth="1.8" />
      <line x1="39" y1="56" x2="53" y2="56" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      {/* Right flute */}
      <path d="M68 14 L80 14 L77 36 Q74 42 74 42 Q71 42 71 36 Z" fill="#F5DFC0" stroke={accent} strokeWidth="1.8" />
      <line x1="74" y1="42" x2="74" y2="56" stroke={accent} strokeWidth="1.8" />
      <line x1="67" y1="56" x2="81" y2="56" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      {/* Floating heart between flutes */}
      <path
        d="M60 15 C60 10 53 8 51 13 C49 18 60 25 60 25 C60 25 71 18 69 13 C67 8 60 10 60 15 Z"
        fill={primary}
        fillOpacity="0.88"
      />
    </svg>
  );
}

function FloatingHeartsRosesAndSparkles({
  primary,
  accent,
}: {
  primary: string;
  accent: string;
}) {
  const items = [
    { left: "6%", top: "10%", kind: "heart", dur: 5.8, delay: 0 },
    { left: "90%", top: "12%", kind: "sparkle", dur: 5.2, delay: 0.6 },
    { left: "11%", top: "46%", kind: "rose", dur: 7.0, delay: 1.2, hideMobile: true },
    { left: "87%", top: "52%", kind: "heart", dur: 6.4, delay: 0.4, hideMobile: true },
    { left: "5%", top: "80%", kind: "sparkle", dur: 6.1, delay: 1.0 },
    { left: "91%", top: "82%", kind: "rose", dur: 6.8, delay: 1.6 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((item, idx) => (
        <motion.div
          key={idx}
          animate={{
            y: [0, -18, 0],
            x: [0, idx % 2 === 0 ? 6 : -6, 0],
            opacity: [0.24, 0.62, 0.24],
          }}
          transition={{ repeat: Infinity, duration: item.dur, delay: item.delay, ease: "easeInOut" }}
          style={{
            left: item.left,
            top: item.top,
            color: idx % 2 === 0 ? primary : accent,
          }}
          className={`absolute ${item.hideMobile ? "hidden sm:block" : "block"}`}
        >
          {item.kind === "heart" ? (
            <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
          ) : item.kind === "sparkle" ? (
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <circle cx="12" cy="12" r="9" fill="#E6BEBF" fillOpacity="0.85" />
              <circle cx="12" cy="12" r="5" fill={primary} fillOpacity="0.7" />
              <circle cx="12" cy="12" r="2" fill="#FFFCF8" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export function AnniversaryInvitationTemplate({
  invitation,
  lang,
  musicPlaying,
  onToggleMusic,
  embedded = false,
  isPreviewOnly = false,
}: AnniversaryInvitationTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const cfg = invitation.config || ({} as Invitation["config"]);

  const primary = cfg.palette?.primary || "#A66C72";
  const accent = cfg.palette?.accent || "#C5A46D";
  const animationsActive = cfg.animationsEnabled !== false && !prefersReducedMotion;
  const safeMapUrl = sanitizeSafeUrl(cfg.googleMapsUrl);

  const displayTitle =
    lang === "si" && cfg.eventTitleSi
      ? cfg.eventTitleSi
      : cfg.eventTitle || (lang === "si" ? "ආදරණීය විවාහ සංවත්සරය" : "Celebrating Years of Love");
  const displayPerson =
    lang === "si" && cfg.personNameSi
      ? cfg.personNameSi
      : cfg.personName || (lang === "si" ? "සහකරු" : "Partner One");
  const displayPartner =
    lang === "si" && cfg.partnerNameSi
      ? cfg.partnerNameSi
      : cfg.partnerName || "";
  const displayMessage =
    lang === "si" && cfg.messageSi
      ? cfg.messageSi
      : cfg.message ||
        (lang === "si"
          ? "ආදරයෙන් බැඳුණු සුන්දර වසර ගණනාවක් සමරන අපගේ සංවත්සර සැමරුමට ඔබට ආදරයෙන් ආරාධනා."
          : "Every year together has been a cherished chapter. Come raise a glass with us as we celebrate love, laughter, and our journey ahead.");

  const photos = Array.isArray(cfg.photos) ? cfg.photos.filter(Boolean) : [];

  // Build dynamic anniversary timeline from DB config
  const timelineItems: { label: string; detail: string; kind: "toast" | "dinner" | "venue" }[] = [];
  if (cfg.ceremonyDetails) {
    timelineItems.push({
      label: lang === "si" ? "පිළිගැනීම සහ ආශිර්වාද" : "Welcome & Champagne Toast",
      detail: cfg.ceremonyDetails,
      kind: "toast",
    });
  } else if (cfg.eventDate || cfg.eventTime) {
    timelineItems.push({
      label: lang === "si" ? "සැමරුම් ආරම්භය" : "Welcome & Champagne Toast",
      detail: [cfg.eventDate, cfg.eventTime].filter(Boolean).join(" • "),
      kind: "toast",
    });
  }
  if (cfg.receptionDetails) {
    timelineItems.push({
      label: lang === "si" ? "රාත්‍රී භෝජන සංග්‍රහය" : "Candlelit Dinner & Toasts",
      detail: cfg.receptionDetails,
      kind: "dinner",
    });
  }
  if (cfg.venueName) {
    timelineItems.push({
      label: lang === "si" ? "සැමරුම් ස්ථානය" : "Celebration Venue",
      detail: cfg.venueAddress ? `${cfg.venueName} — ${cfg.venueAddress}` : cfg.venueName,
      kind: "venue",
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
    <div className="relative bg-gradient-to-b from-[#FAF0EE] via-[#FFFCF8] to-[#F6EDE5]">
      {animationsActive && (
        <FloatingHeartsRosesAndSparkles primary={primary} accent={accent} />
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-14 sm:space-y-16">
        {/* SECTION 1: ROMANTIC ANNIVERSARY HERO CARD */}
        <motion.section
          {...revealMotion}
          className="relative rounded-[2.25rem] border border-[#E5C9C9] bg-[#FFFCF8]/98 p-6 sm:p-12 md:p-14 text-center shadow-[0_28px_75px_-28px_rgba(166,108,114,0.22)] space-y-6 overflow-hidden"
        >
          {/* Rose-gold double frame */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[1.75rem] border"
            style={{ borderColor: `${primary}45` }}
            aria-hidden="true"
          />

          <RoseBotanicalCorner
            roseColor={primary}
            goldColor={accent}
            className="absolute top-2 left-2 w-20 h-20 sm:w-24 sm:h-24 opacity-85"
          />
          <RoseBotanicalCorner
            roseColor={primary}
            goldColor={accent}
            className="absolute top-2 right-2 w-20 h-20 sm:w-24 sm:h-24 -scale-x-100 opacity-85"
          />

          <div className="relative z-10 space-y-6">
            <ChampagneToastCrest accent={accent} primary={primary} />

            <AnimatedCharacter
              type="anniversary"
              size="md"
              primaryColor={primary}
              accentColor={accent}
              animationsEnabled={animationsActive}
            />

            {cfg.ageOrMilestone && (
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] border"
                style={{
                  borderColor: `${accent}60`,
                  backgroundColor: "#FAF0EE",
                  color: primary,
                }}
              >
                <Heart className="w-3 h-3 fill-current" />
                <span>{cfg.ageOrMilestone}</span>
              </div>
            )}

            <p className="text-[11px] uppercase tracking-[0.26em] text-[#76645B] font-semibold">
              {displayTitle}
            </p>

            {/* Couple Names */}
            <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold tracking-tight text-[#352923] leading-[1.12]">
              <span>{displayPerson}</span>
              {displayPartner && (
                <>
                  <span
                    className="block sm:inline font-normal italic mx-2.5"
                    style={{ color: primary }}
                  >
                    &amp;
                  </span>
                  <span>{displayPartner}</span>
                </>
              )}
            </h1>

            <div className="flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-14 sm:w-24" style={{ backgroundColor: `${primary}55` }} />
              <Heart className="w-3.5 h-3.5 fill-current" style={{ color: primary }} />
              <span className="h-px w-14 sm:w-24" style={{ backgroundColor: `${primary}55` }} />
            </div>

            {/* Romantic Message */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg italic font-serif-luxury leading-relaxed text-[#6E5C53]">
              &ldquo;{displayMessage}&rdquo;
            </p>

            <MusicPlayer
              musicTrack={cfg.musicTrack}
              musicUrl={cfg.musicUrl}
              musicPlaying={musicPlaying}
              onToggleMusic={onToggleMusic}
              playLabel={lang === "si" ? "සංගීතය වාදනය" : "Play Romantic Music"}
              pauseLabel={lang === "si" ? "සංගීතය නවතන්න" : "Pause Romantic Music"}
              accentColor={accent}
              primaryColor={primary}
              borderColor="#E5C9C9"
              surfaceColor="#FAF0EE"
            />

            {/* Date, Time, Venue Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              <div className="rounded-2xl border border-[#E5C9C9] bg-[#FAF0EE]/55 p-4 flex items-start gap-3">
                <Calendar className="w-5 h-5 shrink-0 mt-0.5" style={{ color: primary }} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "දිනය" : "Date"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.eventDate || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Date to be announced")}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E5C9C9] bg-[#FAF0EE]/55 p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: primary }} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "වේලාව" : "Time"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.eventTime || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Time to be announced")}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E5C9C9] bg-[#FAF0EE]/55 p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: primary }} />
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
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C9C9] bg-[#FFFCF8] px-5 py-2 text-xs sm:text-sm text-[#352923]">
                <Shirt className="w-4 h-4 shrink-0" style={{ color: accent }} />
                <span>
                  <strong className="text-[#A66C72]">
                    {lang === "si" ? "ඇඳුම් පැළඳුම්:" : "Dress Code:"}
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
                  className="touch-manipulation inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-[#FFFCF8] px-6 py-2.5 text-sm font-semibold text-[#352923] hover:bg-[#FAF0EE] transition-colors shadow-sm"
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

        {/* SECTION 2: ANNIVERSARY TIMELINE */}
        {timelineItems.length > 0 && (
          <motion.section
            {...revealMotion}
            className="rounded-3xl border border-[#E5C9C9] bg-[#FFFCF8]/95 p-6 sm:p-10 shadow-sm space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
                {lang === "si" ? "සන්ධ්‍යා කාලසටහන" : "Evening Celebration"}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
                {lang === "si" ? "සංවත්සර කාලසටහන" : "Anniversary Timeline"}
              </h2>
            </div>

            <div className="relative max-w-2xl mx-auto pl-7 sm:pl-9 space-y-5">
              <div
                className="absolute left-[11px] sm:left-[15px] top-2 bottom-2 w-px"
                style={{ backgroundColor: `${primary}55` }}
                aria-hidden="true"
              />
              {timelineItems.map((item, idx) => (
                <div
                  key={idx}
                  className="relative rounded-2xl border border-[#E5C9C9] bg-[#FAF0EE]/50 p-4 sm:p-5"
                >
                  <span
                    className="absolute -left-[29px] sm:-left-[33px] top-5 w-6 h-6 rounded-full border-2 border-[#FFFCF8] flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: idx % 2 === 0 ? primary : accent }}
                  >
                    {item.kind === "toast" ? (
                      <Wine className="w-3 h-3 text-[#FFFCF8]" />
                    ) : item.kind === "dinner" ? (
                      <Heart className="w-3 h-3 text-[#FFFCF8] fill-current" />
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

        {/* SECTION 3: COUNTDOWN */}
        {cfg.countdownEnabled !== false && cfg.eventDate && (
          <motion.section
            {...revealMotion}
            className="rounded-3xl border border-[#E5C9C9] bg-gradient-to-b from-[#FFFCF8] to-[#FAF0EE]/70 p-6 sm:p-10 text-center shadow-sm space-y-5"
          >
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A66C72] font-semibold">
                {lang === "si" ? "ආදරයේ මතකය" : "To Many More Years"}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
                {lang === "si" ? "සැමරුමට ඉතිරි කාලය" : "Counting Down Together"}
              </h2>
            </div>
            <CountdownTimer
              targetDate={cfg.eventDate}
              targetTime={cfg.eventTime}
              timeZone={cfg.eventTimezone}
              accentColor={primary}
              language={lang}
            />
          </motion.section>
        )}

        {/* SECTION 4: COUPLE PHOTO GALLERY */}
        {photos.length > 0 && (
          <motion.section {...revealMotion}>
            <PhotoGallery
              photos={photos}
              eyebrow={lang === "si" ? "ආදරණීය මතක සටහන්" : "Through The Years"}
              heading={lang === "si" ? "මතක සටහන් ගැලරිය" : "Couple Gallery"}
              altPrefix={`${displayPerson} anniversary memory`}
              openAriaPrefix="Open anniversary gallery photo"
              viewerAriaLabel="Anniversary photo gallery viewer"
              primaryColor={primary}
              borderColor="#E5C9C9"
              cardBgColor="#FAF0EE"
              lang={lang}
            />
          </motion.section>
        )}

        {/* SECTION 5: RSVP */}
        {cfg.rsvpEnabled !== false && (
          <motion.section {...revealMotion}>
            <RsvpSection
              invitationId={invitation.id}
              accentColor={primary}
              languageOverride={lang}
              isPreviewOnly={isPreviewOnly}
            />
          </motion.section>
        )}

        {/* SECTION 6: CLOSING NOTE */}
        <motion.footer
          {...revealMotion}
          className="text-center space-y-3 pt-6 border-t border-[#E5C9C9]"
        >
          <p className="font-serif-luxury italic text-xl sm:text-2xl text-[#A66C72]">
            {cfg.closingNote ||
              (lang === "si"
                ? "අපගේ සතුට බෙදාගැනීමට පැමිණෙන ඔබ සැමට ස්තූතියි."
                : "Cheers to love, friendship, and celebrating this milestone together.")}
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
