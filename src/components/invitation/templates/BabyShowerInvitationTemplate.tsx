"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Baby,
  Calendar,
  Clock,
  Cloud,
  Gift,
  MapPin,
  Moon,
  Shirt,
  Sparkles,
  Star,
} from "lucide-react";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";
import { AnimatedCharacter } from "@/components/invitation/AnimatedCharacter";
import { CountdownTimer } from "@/components/invitation/CountdownTimer";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { PhotoGallery } from "@/components/invitation/PhotoGallery";
import { RsvpSection } from "@/components/invitation/RsvpSection";
import type { Invitation, Language } from "@/types/database";

interface BabyShowerInvitationTemplateProps {
  invitation: Invitation;
  lang: Language;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  embedded?: boolean;
  isPreviewOnly?: boolean;
}

function CuteTeddyBearCrest({
  goldColor,
  pinkColor,
  blueColor,
}: {
  goldColor: string;
  pinkColor: string;
  blueColor: string;
}) {
  return (
    <svg
      viewBox="0 0 180 120"
      className="w-36 h-24 mx-auto select-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Soft pastel cloud base */}
      <path
        d="M36 98 C25 98 18 90 20 80 C21 71 30 66 39 68 C45 57 59 54 70 62 C78 52 96 52 106 62 C117 56 132 60 137 70 C147 69 156 76 156 85 C156 93 149 98 140 98 Z"
        fill="#FFFCF8"
        stroke={goldColor}
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Crescent moon */}
      <path
        d="M38 30 C31 30 26 36 27 43 C28 50 35 54 42 52 C37 50 35 45 36 40 C37 35 40 32 44 31 C42 30 40 30 38 30 Z"
        fill={goldColor}
        fillOpacity="0.72"
      />
      {/* Floating pastel balloons */}
      <ellipse cx="144" cy="34" rx="9" ry="11" fill={blueColor} fillOpacity="0.75" />
      <path d="M144 45 Q141 56 138 66" stroke={goldColor} strokeWidth="1.2" strokeOpacity="0.7" />
      <ellipse cx="129" cy="24" rx="7.5" ry="9.5" fill={pinkColor} fillOpacity="0.8" />
      <path d="M129 33.5 Q128 48 131 62" stroke={goldColor} strokeWidth="1.1" strokeOpacity="0.65" />

      {/* Cute Teddy Bear */}
      {/* Ears */}
      <circle cx="72" cy="32" r="9" fill="#D4B093" />
      <circle cx="72" cy="32" r="5" fill={pinkColor} fillOpacity="0.7" />
      <circle cx="106" cy="32" r="9" fill="#D4B093" />
      <circle cx="106" cy="32" r="5" fill={pinkColor} fillOpacity="0.7" />
      {/* Body */}
      <ellipse cx="89" cy="75" rx="20" ry="18" fill="#DFBEA3" />
      <ellipse cx="89" cy="76" rx="12" ry="11" fill="#F8ECE1" />
      {/* Paws */}
      <ellipse cx="69" cy="73" rx="6.5" ry="5" transform="rotate(-20 69 73)" fill="#D4B093" />
      <ellipse cx="109" cy="73" rx="6.5" ry="5" transform="rotate(20 109 73)" fill="#D4B093" />
      {/* Head */}
      <circle cx="89" cy="48" r="19" fill="#DFBEA3" />
      <ellipse cx="89" cy="52" rx="9" ry="7" fill="#F8ECE1" />
      {/* Eyes & nose */}
      <circle cx="81.5" cy="45" r="2.1" fill="#352923" />
      <circle cx="96.5" cy="45" r="2.1" fill="#352923" />
      <circle cx="82" cy="44.3" r="0.65" fill="#FFFCF8" />
      <circle cx="97" cy="44.3" r="0.65" fill="#FFFCF8" />
      <ellipse cx="89" cy="49.5" rx="3" ry="2.1" fill="#8A5E4B" />
      <path d="M86 53 Q89 56 92 53" stroke="#8A5E4B" strokeWidth="1.4" strokeLinecap="round" />
      {/* Rosy cheeks */}
      <circle cx="76" cy="50" r="2.8" fill={pinkColor} fillOpacity="0.6" />
      <circle cx="102" cy="50" r="2.8" fill={pinkColor} fillOpacity="0.6" />
      {/* Bowtie */}
      <path d="M82 63 L89 66.5 L82 70 Z" fill={blueColor} />
      <path d="M96 63 L89 66.5 L96 70 Z" fill={blueColor} />
      <circle cx="89" cy="66.5" r="2.2" fill={goldColor} />

      {/* Twinkle stars */}
      <path d="M55 24 L56.8 28.5 L61.5 30 L56.8 31.5 L55 36 L53.2 31.5 L48.5 30 L53.2 28.5 Z" fill={goldColor} />
      <path d="M117 48 L118.2 51 L121.2 52 L118.2 53 L117 56 L115.8 53 L112.8 52 L115.8 51 Z" fill={goldColor} fillOpacity="0.85" />
    </svg>
  );
}

function PastelCornerClouds({
  blueColor,
  pinkColor,
  goldColor,
  className = "",
}: {
  blueColor: string;
  pinkColor: string;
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
      <circle cx="28" cy="28" r="16" fill={blueColor} fillOpacity="0.28" />
      <circle cx="44" cy="24" r="13" fill={pinkColor} fillOpacity="0.3" />
      <circle cx="18" cy="36" r="10" fill="#FFFCF8" fillOpacity="0.7" />
      <path
        d="M66 16 L67.8 20.5 L72.5 22 L67.8 23.5 L66 28 L64.2 23.5 L59.5 22 L64.2 20.5 Z"
        fill={goldColor}
        fillOpacity="0.65"
      />
      <circle cx="24" cy="58" r="3" fill={goldColor} fillOpacity="0.45" />
    </svg>
  );
}

function FloatingBabyShowerDecor({
  pinkColor,
  blueColor,
  goldColor,
}: {
  pinkColor: string;
  blueColor: string;
  goldColor: string;
}) {
  const items = [
    { left: "6%", top: "10%", kind: "cloud", dur: 6.4, delay: 0 },
    { left: "89%", top: "12%", kind: "star", dur: 5.2, delay: 0.5 },
    { left: "10%", top: "45%", kind: "balloon-pink", dur: 7.2, delay: 1.1, hideMobile: true },
    { left: "88%", top: "48%", kind: "balloon-blue", dur: 6.8, delay: 0.4, hideMobile: true },
    { left: "5%", top: "79%", kind: "star", dur: 5.9, delay: 0.9 },
    { left: "91%", top: "82%", kind: "cloud", dur: 7.4, delay: 1.5 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((item, idx) => (
        <motion.div
          key={idx}
          animate={{
            y: [0, -16, 0],
            x: [0, idx % 2 === 0 ? 7 : -7, 0],
            opacity: [0.3, 0.72, 0.3],
          }}
          transition={{ repeat: Infinity, duration: item.dur, delay: item.delay, ease: "easeInOut" }}
          style={{ left: item.left, top: item.top }}
          className={`absolute ${item.hideMobile ? "hidden sm:block" : "block"}`}
        >
          {item.kind === "cloud" ? (
            <Cloud className="w-6 h-6 sm:w-7 sm:h-7" style={{ color: blueColor, fill: "#FFFCF8" }} />
          ) : item.kind === "star" ? (
            <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-current" style={{ color: goldColor }} />
          ) : (
            <div className="flex flex-col items-center">
              <div
                className="w-7 h-9 rounded-full shadow-sm border border-[#FFFCF8]/70"
                style={{ backgroundColor: item.kind === "balloon-pink" ? pinkColor : blueColor }}
              />
              <div className="w-px h-8 bg-[#C5A46D]/45" />
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export function BabyShowerInvitationTemplate({
  invitation,
  lang,
  musicPlaying,
  onToggleMusic,
  embedded = false,
  isPreviewOnly = false,
}: BabyShowerInvitationTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const cfg = invitation.config || ({} as Invitation["config"]);

  const primary = cfg.palette?.primary || "#C68F91";
  const accent = cfg.palette?.accent || "#C5A46D";
  const softPink = "#F3CBD4";
  const babyBlue = "#B8D8EB";
  const animationsActive = cfg.animationsEnabled !== false && !prefersReducedMotion;
  const safeMapUrl = sanitizeSafeUrl(cfg.googleMapsUrl);

  const displayTitle =
    lang === "si" && cfg.eventTitleSi
      ? cfg.eventTitleSi
      : cfg.eventTitle || (lang === "si" ? "පුංචි තාරකාවක් පිළිගැනීමේ සැමරුම" : "A Little Star Is On The Way");
  const displayPerson =
    lang === "si" && cfg.personNameSi
      ? cfg.personNameSi
      : cfg.personName || (lang === "si" ? "ආදරණීය දෙමාපියන්" : "Parents-to-Be");
  const displayPartner =
    lang === "si" && cfg.partnerNameSi ? cfg.partnerNameSi : cfg.partnerName || "";
  const displayMessage =
    lang === "si" && cfg.messageSi
      ? cfg.messageSi
      : cfg.message ||
        (lang === "si"
          ? "අපේ පුංචි කිරිකැටියා පිළිගැනීමේ සුන්දර සවස් යාමයට ආදරයෙන් එක්වන්න."
          : "Join us for pastel afternoon tea, sweet wishes, and joyful anticipation as we prepare to welcome our little miracle.");

  const photos = Array.isArray(cfg.photos) ? cfg.photos.filter(Boolean) : [];

  // Build dynamic event details cards from DB config
  const detailCards: { title: string; body: string; icon: "baby" | "gift" | "moon" }[] = [
    {
      title: lang === "si" ? "සැමරුම් විස්තර" : "Celebration & Afternoon Tea",
      body:
        cfg.ceremonyDetails ||
        (lang === "si"
          ? "සතුටු සාමීචිය, සුභ පැතුම් සහ රසවත් තේ පැන් සංග්‍රහය."
          : `Gather with family and friends at ${cfg.venueName || "our celebration venue"} for warm wishes, sweet treats, and keepsake moments.`),
      icon: "baby",
    },
    {
      title: lang === "si" ? "ක්‍රීඩා සහ ආශිර්වාද" : "Games, Wishes & Keepsakes",
      body:
        cfg.receptionDetails ||
        (lang === "si"
          ? "පුංචි ක්‍රීඩා, ආශිර්වාද පත්‍රිකා සහ ඡායාරූප ගැනීම."
          : "Share a handwritten note for the baby’s memory book and enjoy lighthearted baby shower games together."),
      icon: "gift",
    },
  ];

  if (cfg.dressCode) {
    detailCards.push({
      title: lang === "si" ? "ඇඳුම් පැළඳුම්" : "Pastel Dress Code",
      body: cfg.dressCode,
      icon: "moon",
    });
  }

  const revealMotion = animationsActive
    ? {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.05 },
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
      }
    : {};

  return (
    <div className="relative bg-gradient-to-b from-[#F4F8FB] via-[#FFFCF8] to-[#FDF2F4]">
      {animationsActive && (
        <FloatingBabyShowerDecor
          pinkColor={softPink}
          blueColor={babyBlue}
          goldColor={accent}
        />
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-12 sm:space-y-16">
        {/* SECTION 1: BABY SHOWER HERO CARD */}
        <motion.section
          {...revealMotion}
          className="relative rounded-[2.25rem] border border-[#E6D9D5] bg-[#FFFCF8]/98 p-6 sm:p-12 md:p-14 text-center shadow-[0_26px_70px_-28px_rgba(141,184,214,0.28)] space-y-6 overflow-hidden"
        >
          {/* Champagne gold inner border */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[1.75rem] border"
            style={{ borderColor: `${accent}50` }}
            aria-hidden="true"
          />

          <PastelCornerClouds
            blueColor={babyBlue}
            pinkColor={softPink}
            goldColor={accent}
            className="absolute top-2 left-2 w-20 h-20 sm:w-24 sm:h-24"
          />
          <PastelCornerClouds
            blueColor={babyBlue}
            pinkColor={softPink}
            goldColor={accent}
            className="absolute top-2 right-2 w-20 h-20 sm:w-24 sm:h-24 -scale-x-100"
          />

          <div className="relative z-10 space-y-6">
            <AnimatedCharacter
              type="baby-shower"
              size="md"
              primaryColor={primary}
              accentColor={accent}
              animationsEnabled={animationsActive}
            />
            <CuteTeddyBearCrest
              goldColor={accent}
              pinkColor={softPink}
              blueColor={babyBlue}
            />

            {cfg.ageOrMilestone && (
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] border"
                style={{
                  borderColor: `${accent}65`,
                  backgroundColor: "#F5F9FC",
                  color: "#7E5D60",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
                <span>{cfg.ageOrMilestone}</span>
              </div>
            )}

            <p className="text-[11px] uppercase tracking-[0.25em] text-[#76645B] font-semibold">
              {displayTitle}
            </p>

            {/* Parents' Names */}
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8E7A71]">
                {lang === "si" ? "ආදරණීය දෙමාපියන් වෙනුවෙන්" : "Honoring Parents-to-Be"}
              </p>
              <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold tracking-tight text-[#352923] leading-[1.14]">
                <span>{displayPerson}</span>
                {displayPartner && (
                  <>
                    <span
                      className="block sm:inline font-normal italic mx-2.5"
                      style={{ color: accent }}
                    >
                      &amp;
                    </span>
                    <span>{displayPartner}</span>
                  </>
                )}
              </h1>
            </div>

            <div className="flex items-center justify-center gap-3" aria-hidden="true">
              <span className="h-px w-12 sm:w-20 bg-[#B8D8EB]" />
              <Moon className="w-4 h-4" style={{ color: accent }} />
              <Star className="w-3.5 h-3.5 fill-current" style={{ color: accent }} />
              <span className="h-px w-12 sm:w-20 bg-[#F3CBD4]" />
            </div>

            <p className="max-w-2xl mx-auto text-base sm:text-lg italic font-serif-luxury leading-relaxed text-[#6E5C53]">
              &ldquo;{displayMessage}&rdquo;
            </p>

            <MusicPlayer
              musicTrack={cfg.musicTrack}
              musicUrl={cfg.musicUrl}
              musicPlaying={musicPlaying}
              onToggleMusic={onToggleMusic}
              playLabel={lang === "si" ? "සංගීතය වාදනය" : "Play Lullaby Music"}
              pauseLabel={lang === "si" ? "සංගීතය නවතන්න" : "Pause Lullaby Music"}
              accentColor={accent}
              primaryColor={primary}
              borderColor="#DCE7EF"
              surfaceColor="#F5F9FC"
            />

            {/* Date, Time, Venue Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              <div className="rounded-2xl border border-[#E6EEF4] bg-[#F6FAFD] p-4 flex items-start gap-3">
                <Calendar className="w-5 h-5 shrink-0 mt-0.5 text-[#7AA6C2]" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "දිනය" : "Date"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.eventDate || (lang === "si" ? "ළඟදීම දැනුම් දෙනු ලැබේ" : "Date to be announced")}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#F2E0E3] bg-[#FDF6F7] p-4 flex items-start gap-3">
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
              <div className="rounded-2xl border border-[#EAE0D0] bg-[#FAF5EE] p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                    {lang === "si" ? "ස්ථානය" : "Venue"}
                  </p>
                  <p className="font-semibold text-sm text-[#352923]">
                    {cfg.venueName || (lang === "si" ? "ස්ථානය පසුව දැනුම් දෙයි" : "Venue to be announced")}
                  </p>
                  {cfg.venueAddress && (
                    <p className="text-xs text-[#76645B] mt-0.5">{cfg.venueAddress}</p>
                  )}
                </div>
              </div>
            </div>

            {cfg.dressCode && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E6D9D5] bg-[#FAF4EC] px-4 py-1.5 text-xs text-[#76645B]">
                <Shirt className="w-3.5 h-3.5" style={{ color: accent }} />
                <span>
                  {lang === "si" ? "ඇඳුම් පැළඳුම්" : "Dress Code"}:{" "}
                  <strong className="text-[#352923]">{cfg.dressCode}</strong>
                </span>
              </div>
            )}

            {safeMapUrl && (
              <div>
                <a
                  href={safeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="touch-manipulation inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-[#FFFCF8] shadow-sm transition-transform hover:-translate-y-0.5"
                  style={{ backgroundColor: primary }}
                >
                  <MapPin className="w-4 h-4" />
                  <span>
                    {lang === "si" ? "Google Maps හි ස්ථානය බලන්න" : "Open Location in Google Maps"}
                  </span>
                </a>
              </div>
            )}
          </div>
        </motion.section>

        {/* SECTION 2: EVENT DETAILS */}
        <motion.section {...revealMotion} className="space-y-6">
          <div className="text-center space-y-1">
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#7AA6C2] font-semibold">
              {lang === "si" ? "සුන්දර සැමරුම" : "Shower Highlights"}
            </span>
            <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
              {lang === "si" ? "උත්සව විස්තර" : "Event Details"}
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 ${
              detailCards.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
            }`}
          >
            {detailCards.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-[#E6D9D5] bg-[#FFFCF8]/95 p-6 shadow-sm space-y-2.5"
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor:
                      item.icon === "baby"
                        ? "#EEF6FB"
                        : item.icon === "gift"
                          ? "#FDF0F3"
                          : "#FAF4EA",
                    color:
                      item.icon === "baby"
                        ? "#6D9BB8"
                        : item.icon === "gift"
                          ? primary
                          : accent,
                  }}
                >
                  {item.icon === "baby" ? (
                    <Baby className="w-5 h-5" />
                  ) : item.icon === "gift" ? (
                    <Gift className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </div>
                <h3 className="font-serif-luxury text-lg font-semibold text-[#352923]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#76645B] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 3: COUNTDOWN TIMER */}
        {cfg.countdownEnabled !== false && cfg.eventDate && (
          <motion.section
            {...revealMotion}
            className="rounded-3xl border border-[#E6D9D5] bg-[#FFFCF8]/90 p-6 sm:p-10 text-center space-y-5 shadow-sm"
          >
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#7AA6C2] font-semibold">
                {lang === "si" ? "ආදරණීය බලාපොරොත්තුව" : "Counting Down With Joy"}
              </span>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#352923]">
                {lang === "si" ? "පුංචි අමුත්තා එනතුරු" : "Until We Celebrate Baby"}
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

        {/* SECTION 4: INTERACTIVE PHOTO GALLERY */}
        {photos.length > 0 && (
          <motion.section {...revealMotion}>
            <PhotoGallery
              photos={photos}
              eyebrow={lang === "si" ? "සුන්දර මතක" : "Sweet Moments"}
              heading={lang === "si" ? "ඡායාරූප ගැලරිය" : "Photo Gallery"}
              altPrefix={`${displayPerson} baby shower memory`}
              openAriaPrefix="Open baby shower gallery photo"
              viewerAriaLabel="Baby shower photo gallery viewer"
              primaryColor={primary}
              borderColor="#E6D9D5"
              cardBgColor="#F6FAFD"
              lang={lang}
            />
          </motion.section>
        )}

        {/* SECTION 5: RSVP FORM */}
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
          className="text-center space-y-3 pt-6 border-t border-[#E6D9D5]"
        >
          <p className="font-serif-luxury italic text-xl sm:text-2xl text-[#A66C72]">
            {cfg.closingNote ||
              (lang === "si"
                ? "අපේ පුංචි කිරිකැටියාට ඔබේ ආශිර්වාදය රැගෙන එන්න."
                : "Twinkle, twinkle little star — we can’t wait to celebrate who you are.")}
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
