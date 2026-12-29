"use client";

import React, { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { ambientPlayer, type MusicTrackId } from "@/lib/audio/synth-music";
import { sanitizeSafeUrl } from "@/lib/security/sanitize";

interface MusicPlayerProps {
  musicTrack: MusicTrackId;
  musicUrl?: string;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  playLabel: string;
  pauseLabel: string;
  accentColor: string;
  primaryColor: string;
  borderColor?: string;
  surfaceColor?: string;
}

const SYNTH_LOOP_DURATION = 32; // seconds for visual loop progress of ambient synth

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function MusicPlayer({
  musicTrack,
  musicUrl,
  musicPlaying,
  onToggleMusic,
  playLabel,
  pauseLabel,
  accentColor,
  primaryColor,
  borderColor = "#E7D8CB",
  surfaceColor = "#FFFCF8",
}: MusicPlayerProps) {
  const safeAudioUrl = sanitizeSafeUrl(musicUrl);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [useAudioFallback, setUseAudioFallback] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(SYNTH_LOOP_DURATION);

  const usingRealAudio = Boolean(safeAudioUrl && !useAudioFallback);

  // Sync volume & mute to whichever engine is active
  useEffect(() => {
    ambientPlayer.setVolume(volume);
    ambientPlayer.setMuted(muted);
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  // If using an authorized uploaded audio file, drive <audio> play/pause from musicPlaying
  useEffect(() => {
    if (!usingRealAudio || !audioRef.current) return;
    const el = audioRef.current;
    if (musicPlaying) {
      ambientPlayer.stop();
      void el.play().catch(() => {
        // Fallback to Web Audio synth if file fails to play
        setUseAudioFallback(true);
        ambientPlayer.start(musicTrack);
      });
    } else {
      el.pause();
    }
  }, [musicPlaying, usingRealAudio, musicTrack]);

  // Track synthetic loop progress while synth is playing
  useEffect(() => {
    if (usingRealAudio || !musicPlaying) return;
    setDuration(SYNTH_LOOP_DURATION);
    const id = window.setInterval(() => {
      setCurrentTime((prev) => (prev + 1) % SYNTH_LOOP_DURATION);
    }, 1000);
    return () => window.clearInterval(id);
  }, [musicPlaying, usingRealAudio]);

  if ((!musicTrack || musicTrack === "none") && !safeAudioUrl) {
    return null;
  }

  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      style={{ borderColor, backgroundColor: surfaceColor }}
      className="inline-flex flex-col gap-2.5 rounded-2xl border px-4 py-3 shadow-sm max-w-sm w-full mx-auto"
    >
      {safeAudioUrl && !useAudioFallback && (
        <audio
          ref={audioRef}
          src={safeAudioUrl}
          preload="metadata"
          loop
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onError={() => setUseAudioFallback(true)}
        />
      )}

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleMusic}
          className="touch-manipulation inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#352923] hover:opacity-90 transition-opacity"
          style={{ backgroundColor: `${accentColor}1E` }}
        >
          {musicPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 shrink-0" style={{ color: primaryColor }} />
              <span>{pauseLabel}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
              <Music className="w-3.5 h-3.5 shrink-0" style={{ color: primaryColor }} />
              <span>{playLabel}</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute music" : "Mute music"}
            className="touch-manipulation p-1.5 rounded-full hover:bg-[#F6EDE5] text-[#76645B] transition-colors"
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-[#A66C72]" />
            ) : (
              <Volume2 className="w-4 h-4" style={{ color: primaryColor }} />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const next = Number(e.target.value);
              setVolume(next);
              if (next > 0 && muted) setMuted(false);
            }}
            aria-label="Music volume"
            style={{ accentColor: primaryColor }}
            className="w-16 sm:w-20 h-1.5 cursor-pointer"
          />
        </div>
      </div>

      {/* Playback Progress */}
      <div className="flex items-center gap-2 text-[10px] text-[#76645B] tabular-nums">
        <span>{formatTime(currentTime)}</span>
        <div className="flex-1 h-1.5 rounded-full bg-[#E7D8CB]/70 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: accentColor }}
          />
        </div>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
