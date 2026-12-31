"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Globe,
  Heart,
  MapPin,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { ambientPlayer } from "@/lib/audio/synth-music";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";
import { AnimatedCharacter } from "@/components/invitation/AnimatedCharacter";
import { CountdownTimer } from "@/components/invitation/CountdownTimer";
import { EnvelopeOpener } from "@/components/invitation/EnvelopeOpener";
import { FallingHeartsShower } from "@/components/invitation/FallingHeartsShower";
import { RsvpSection } from "@/components/invitation/RsvpSection";
import { BirthdayInvitationTemplate } from "@/components/invitation/templates/BirthdayInvitationTemplate";
import { WeddingInvitationTemplate } from "@/components/invitation/templates/WeddingInvitationTemplate";
import { AnniversaryInvitationTemplate } from "@/components/invitation/templates/AnniversaryInvitationTemplate";
import { BabyShowerInvitationTemplate } from "@/components/invitation/templates/BabyShowerInvitationTemplate";
import type { Invitation, Language } from "@/types/database";

interface InvitationExperienceProps {
  invitation: Invitation;
  embedded?: boolean;
  isPreviewOnly?: boolean;
}

export function InvitationExperience({
  invitation,
  embedded = false,
  isPreviewOnly = false,
}: InvitationExperienceProps) {
  const prefersReducedMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [heartsShowerKey, setHeartsShowerKey] = useState(0);
  const [showHeartsShower, setShowHeartsShower] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [lang, setLang] = useState<Language>(invitation.language || "en");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/i/${invitation.slug}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const cfg = invitation.config;
  const primary = cfg.palette?.primary || "#C68F91";
  const accent = cfg.palette?.accent || "#C5A46D";
  const background = cfg.palette?.background || "#FFFCF8";
  const textColor = cfg.palette?.text || "#352923";
  const animationsActive = cfg.animationsEnabled !== false && !prefersReducedMotion;
  const safeMapUrl = sanitizeSafeUrl(cfg.googleMapsUrl);

  useEffect(() => {
    return () => {
      ambientPlayer.stop();
    };
  }, []);

  useEffect(() => {
    if (!showHeartsShower) return;
    const t = window.setTimeout(() => {
      setShowHeartsShower(false);
    }, 7000);
    return () => window.clearTimeout(t);
  }, [showHeartsShower, heartsShowerKey]);

  const handleOpenEnvelope = () => {
    setOpened(true);
    if (!animationsActive) return;

    if (
      invitation.template_type === "wedding" ||
      invitation.template_type === "anniversary"
    ) {
      setHeartsShowerKey((k) => k + 1);
      setShowHeartsShower(true);
      return;
    }

    if (
      invitation.template_type === "birthday" ||
      invitation.template_type === "graduation"
    ) {
      try {
        confetti({
          particleCount: 65,
          spread: 75,
          origin: { y: 0.6 },
          colors: [primary, accent, "#F6EDE5", "#A66C72"],
        });
      } catch {
        // Ignore confetti errors in headless tests
      }
    }
  };

  const toggleMusic = () => {
    const hasAudio = Boolean(cfg.musicUrl) || (cfg.musicTrack && cfg.musicTrack !== "none");
    if (!hasAudio) return;
    if (musicPlaying) {
      ambientPlayer.stop();
      setMusicPlaying(false);
    } else {
      if (!cfg.musicUrl && cfg.musicTrack !== "none") {
        ambientPlayer.start(cfg.musicTrack || "ivory-serenade");
      }
      setMusicPlaying(true);
    }
  };

  const displayTitle = lang === "si" && cfg.eventTitleSi ? cfg.eventTitleSi : cfg.eventTitle;
  const displayPerson = lang === "si" && cfg.personNameSi ? cfg.personNameSi : cfg.personName;
  const displayPartner =
    lang === "si" && cfg.partnerNameSi ? cfg.partnerNameSi : cfg.partnerName;
  const displayMessage = lang === "si" && cfg.messageSi ? cfg.messageSi : cfg.message;

  const floatingDecor = () => {
    if (!animationsActive) return null;
    if (invitation.template_type === "birthday") {
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {[
            { left: "8%", color: primary, delay: 0 },
            { left: "88%", color: accent, delay: 1.2 },
            { left: "18%", color: "#DFCCB9", delay: 2.1 },
            { left: "78%", color: "#A66C72", delay: 0.7 },
          ].map((b, idx) => (
            <motion.div
              key={idx}
              initial={{ y: 120, opacity: 0 }}
              animate={{ y: [-10, -28, -10], opacity: 0.55 }}
              transition={{ repeat: Infinity, duration: 5.5 + idx, delay: b.delay }}
              style={{ left: b.left }}
              className="absolute top-24 hidden sm:block"
            >
              <div
                className="w-10 h-12 rounded-full shadow-inner"
                style={{ backgroundColor: b.color }}
              />
              <div className="w-px h-14 mx-auto bg-[#C5A46D]/60" />
            </motion.div>
          ))}
        </div>
      );
    }
    if (invitation.template_type === "anniversary" || invitation.template_type === "wedding") {
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {[12, 26, 74, 88].map((leftPct, i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -18, 0], opacity: [0.28, 0.65, 0.28] }}
              transition={{ repeat: Infinity, duration: 4.8 + i, delay: i * 0.6 }}
              style={{ left: `${leftPct}%`, top: `${18 + i * 16}%`, color: primary }}
              className="absolute"
            >
              {invitation.template_type === "anniversary" ? (
                <Heart className="w-5 h-5 fill-current" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </motion.div>
          ))}
        </div>
      );
    }
    if (invitation.template_type === "baby-shower") {
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {[15, 50, 82].map((leftPct, i) => (
            <motion.div
              key={i}
              animate={{ x: [-12, 12, -12], opacity: [0.35, 0.75, 0.35] }}
              transition={{ repeat: Infinity, duration: 6 + i }}
              style={{ left: `${leftPct}%`, top: `${14 + i * 12}%`, color: accent }}
              className="absolute"
            >
              <Star className="w-5 h-5 fill-current" />
            </motion.div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div
      style={{ backgroundColor: background, color: textColor }}
      className={`relative overflow-hidden ${
        embedded
          ? "rounded-3xl border border-[#E7D8CB] shadow-xl min-h-[580px]"
          : "min-h-screen"
      }`}
    >
      {/* Romantic Falling Hearts Shower on Opening Wedding & Anniversary Invitations */}
      {(invitation.template_type === "wedding" ||
        invitation.template_type === "anniversary") && (
        <FallingHeartsShower
          key={`hearts-${heartsShowerKey}`}
          active={showHeartsShower && animationsActive}
          primaryColor={primary}
          accentColor={accent}
        />
      )}

      {/* Top Controls Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-4 border-b border-[#E7D8CB]/70 bg-[#FFFCF8]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {invitation.is_demo && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6EDE5] border border-[#C5A46D]/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#A66C72]">
              <Sparkles className="w-3 h-3 text-[#C5A46D]" />
              {cfg.demoLabel || "Sample Demo Invitation"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {opened && (
            <button
              type="button"
              onClick={() => {
                setOpened(false);
                setReplayCount((c) => c + 1);
              }}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 text-xs font-medium hover:border-[#C5A46D] transition-colors"
              aria-label="Replay envelope animation"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#A66C72]" />
              <span className="hidden sm:inline">{lang === "si" ? "නැවත විවෘත" : "Replay"}</span>
            </button>
          )}
          {!isPreviewOnly && (
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 text-xs font-medium hover:border-[#C5A46D]"
              aria-label="Copy invitation share link"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#A66C72]" />
                  <span>{lang === "si" ? "පිටපත් විය" : "Copied!"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span className="hidden sm:inline">{lang === "si" ? "බෙදාගන්න" : "Share"}</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "si" : "en")}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 text-xs font-medium hover:border-[#C5A46D]"
            aria-label="Toggle invitation language"
          >
            <Globe className="w-3.5 h-3.5 text-[#A66C72]" />
            <span>{lang === "en" ? "සිංහල" : "English"}</span>
          </button>

          {((cfg.musicTrack && cfg.musicTrack !== "none") || cfg.musicUrl) && (
            <button
              type="button"
              onClick={toggleMusic}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-1.5 text-xs font-medium hover:border-[#C5A46D]"
              aria-label={musicPlaying ? "Pause background music" : "Play background music"}
            >
              {musicPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#A66C72]" />
                  <span>{lang === "si" ? "සංගීතය නවතන්න" : "Pause Music"}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <Music className="w-3.5 h-3.5 text-[#A66C72]" />
                  <span>{lang === "si" ? "සංගීතය වාදනය" : "Play Music"}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Stage 1: Envelope Opening Experience */}
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key={`envelope-${replayCount}`}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -12 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <EnvelopeOpener
              templateType={invitation.template_type}
              entranceStyle={cfg.entranceStyle}
              designSlug={cfg.designSlug}
              displayTitle={displayTitle}
              displayPerson={displayPerson}
              displayPartner={displayPartner}
              ageOrMilestone={cfg.ageOrMilestone}
              accentColor={accent}
              primaryColor={primary}
              lang={lang}
              hasMusic={Boolean(cfg.musicUrl || (cfg.musicTrack && cfg.musicTrack !== "none"))}
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              onOpened={handleOpenEnvelope}
            />
          </motion.div>
        ) : invitation.template_type === "birthday" ? (
          <motion.div
            key={`birthday-${replayCount}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <BirthdayInvitationTemplate
              invitation={invitation}
              lang={lang}
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              embedded={embedded}
              isPreviewOnly={isPreviewOnly}
            />
          </motion.div>
        ) : invitation.template_type === "wedding" ? (
          <motion.div
            key={`wedding-${replayCount}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <WeddingInvitationTemplate
              invitation={invitation}
              lang={lang}
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              embedded={embedded}
              isPreviewOnly={isPreviewOnly}
            />
          </motion.div>
        ) : invitation.template_type === "anniversary" ? (
          <motion.div
            key={`anniversary-${replayCount}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnniversaryInvitationTemplate
              invitation={invitation}
              lang={lang}
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              embedded={embedded}
              isPreviewOnly={isPreviewOnly}
            />
          </motion.div>
        ) : invitation.template_type === "baby-shower" ? (
          <motion.div
            key={`baby-shower-${replayCount}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <BabyShowerInvitationTemplate
              invitation={invitation}
              lang={lang}
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              embedded={embedded}
              isPreviewOnly={isPreviewOnly}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`card-${replayCount}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-12"
          >
            {floatingDecor()}

            {/* Main Hero Card */}
            <section className="relative rounded-[2rem] border border-[#E7D8CB] bg-[#FFFCF8]/95 p-6 sm:p-12 text-center shadow-xl space-y-6">
              <div>
                <AnimatedCharacter
                  type={invitation.template_type}
                  size="md"
                  primaryColor={primary}
                  accentColor={accent}
                  animationsEnabled={animationsActive}
                />
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6EDE5] text-xs uppercase tracking-[0.22em] text-[#A66C72]">
                <span>{displayTitle}</span>
              </div>

              <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold tracking-tight leading-tight">
                {displayPerson}
                {displayPartner ? (
                  <>
                    <span className="block sm:inline font-normal italic text-[#C5A46D] mx-2">
                      &amp;
                    </span>
                    {displayPartner}
                  </>
                ) : null}
              </h1>

              {cfg.ageOrMilestone && (
                <p
                  className="font-serif-luxury italic text-xl sm:text-2xl"
                  style={{ color: primary }}
                >
                  {cfg.ageOrMilestone}
                </p>
              )}

              <p className="max-w-2xl mx-auto text-base sm:text-lg leading-relaxed text-[#76645B]">
                {displayMessage}
              </p>

              {/* Date, Time, Venue Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
                <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/55 p-4 flex items-start gap-3">
                  <Calendar className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                      {lang === "si" ? "දිනය" : "Date"}
                    </p>
                    <p className="font-semibold text-sm">{cfg.eventDate}</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/55 p-4 flex items-start gap-3">
                  <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                      {lang === "si" ? "වේලාව" : "Time"}
                    </p>
                    <p className="font-semibold text-sm">{cfg.eventTime}</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#E7D8CB] bg-[#F6EDE5]/55 p-4 flex items-start gap-3">
                  <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
                      {lang === "si" ? "ස්ථානය" : "Venue"}
                    </p>
                    <p className="font-semibold text-sm">{cfg.venueName}</p>
                    {cfg.venueAddress && (
                      <p className="text-xs text-[#76645B] mt-0.5">{cfg.venueAddress}</p>
                    )}
                  </div>
                </div>
              </div>

              {(cfg.ceremonyDetails || cfg.receptionDetails || cfg.dressCode) && (
                <div className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] p-5 text-sm space-y-2 text-left">
                  {cfg.ceremonyDetails && (
                    <p>
                      <strong className="text-[#A66C72]">Ceremony:</strong> {cfg.ceremonyDetails}
                    </p>
                  )}
                  {cfg.receptionDetails && (
                    <p>
                      <strong className="text-[#A66C72]">Reception:</strong> {cfg.receptionDetails}
                    </p>
                  )}
                  {cfg.dressCode && (
                    <p>
                      <strong className="text-[#A66C72]">
                        {lang === "si" ? "ඇඳුම් පැළඳුම්:" : "Dress Code:"}
                      </strong>{" "}
                      {cfg.dressCode}
                    </p>
                  )}
                </div>
              )}

              {safeMapUrl && (
                <div className="pt-2">
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-[#FFFCF8] px-6 py-2.5 text-sm font-medium hover:bg-[#F6EDE5] transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-[#A66C72]" />
                    <span>
                      {lang === "si" ? "Google Maps හි ස්ථානය බලන්න" : "Open Location in Google Maps"}
                    </span>
                  </a>
                </div>
              )}
            </section>

            {/* Countdown */}
            {cfg.countdownEnabled !== false && cfg.eventDate && (
              <section className="space-y-4 text-center">
                <h2 className="font-serif-luxury text-2xl sm:text-3xl">
                  {lang === "si" ? "සැමරුමට ඉතිරි කාලය" : "Counting Down Together"}
                </h2>
                <CountdownTimer
                  targetDate={cfg.eventDate}
                  targetTime={cfg.eventTime}
                  accentColor={accent}
                  language={lang}
                />
              </section>
            )}

            {/* Photo Gallery */}
            {cfg.photos && cfg.photos.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-serif-luxury text-2xl sm:text-3xl text-center">
                  {lang === "si" ? "මතක සටහන් ගැලරිය" : "Cherished Moments"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {cfg.photos.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setLightboxImage(src)}
                      className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#E7D8CB] bg-[#F6EDE5] shadow-sm"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`Celebration memory ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* RSVP */}
            {cfg.rsvpEnabled !== false && (
              <section>
                <RsvpSection
                  invitationId={invitation.id}
                  accentColor={accent}
                  languageOverride={lang}
                  isPreviewOnly={isPreviewOnly}
                />
              </section>
            )}

            {/* Closing Note */}
            <footer className="text-center space-y-3 pt-4 border-t border-[#E7D8CB]">
              <p className="font-serif-luxury italic text-xl text-[#A66C72]">
                {cfg.closingNote ||
                  (lang === "si"
                    ? "ඔබගේ පැමිණීම අපට මහත් සතුටකි."
                    : "We cannot wait to celebrate this unforgettable moment with you.")}
              </p>
              {!embedded && (
                <p className="text-xs text-[#76645B]">
                  Crafted with{" "}
                  <Link href="/" className="underline text-[#A66C72] hover:text-[#352923]">
                    Moments &amp; Magic
                  </Link>
                </p>
              )}
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-[#352923]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-3xl w-full rounded-3xl overflow-hidden bg-[#FFFCF8] p-2">
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#FFFCF8]/90 text-[#352923]"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage}
              alt="Enlarged gallery memory"
              className="w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
