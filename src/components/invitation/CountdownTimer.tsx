"use client";

import React, { useEffect, useState } from "react";
import type { Language } from "@/types/database";

interface CountdownTimerProps {
  targetDate: string;
  targetTime?: string;
  timeZone?: string;
  accentColor: string;
  language: Language;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  past: boolean;
}

function parseTimeParts(targetTime?: string): { hours: number; minutes: number } {
  let hours = 18;
  let minutes = 0;

  if (targetTime) {
    const timeMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(targetTime.trim());
    if (timeMatch) {
      hours = Number(timeMatch[1]);
      minutes = Number(timeMatch[2]);
      const meridiem = timeMatch[3]?.toUpperCase();
      if (meridiem === "PM" && hours < 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;
    }
  }

  return { hours, minutes };
}

function zonedDateTimeToUtcMs(
  year: number,
  monthZeroBased: number,
  day: number,
  hours: number,
  minutes: number,
  timeZone: string
): number | null {
  try {
    const utcGuess = Date.UTC(year, monthZeroBased, day, hours, minutes, 0);
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(new Date(utcGuess));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") map[p.type] = Number(p.value);
    }
    const asUtc = Date.UTC(
      map.year,
      (map.month || 1) - 1,
      map.day || 1,
      map.hour === 24 ? 0 : map.hour || 0,
      map.minute || 0,
      map.second || 0
    );
    const offset = asUtc - utcGuess;
    return utcGuess - offset;
  } catch {
    return null;
  }
}

function parseTargetTimestamp(
  targetDate: string,
  targetTime?: string,
  timeZone?: string
): number {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(targetDate.trim());
  if (dateMatch) {
    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]) - 1;
    const day = Number(dateMatch[3]);
    const { hours, minutes } = parseTimeParts(targetTime);

    if (timeZone) {
      const zoned = zonedDateTimeToUtcMs(year, month, day, hours, minutes, timeZone);
      if (zoned !== null) return zoned;
    }

    return new Date(year, month, day, hours, minutes, 0).getTime();
  }

  const parsed = new Date(targetTime ? `${targetDate} ${targetTime}` : targetDate);
  return parsed.getTime();
}

function computeTimeLeft(
  targetDate: string,
  targetTime?: string,
  timeZone?: string
): TimeLeft {
  const targetMs = parseTargetTimestamp(targetDate, targetTime, timeZone);
  const diff = targetMs - Date.now();

  if (isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    past: false,
  };
}

export function CountdownTimer({
  targetDate,
  targetTime,
  timeZone,
  accentColor,
  language,
}: CountdownTimerProps) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setMounted(true);
    setTimeLeft(computeTimeLeft(targetDate, targetTime, timeZone));
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetDate, targetTime, timeZone));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetDate, targetTime, timeZone]);

  if (!mounted || !timeLeft) {
    return (
      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto" aria-hidden="true">
        {["Days", "Hours", "Minutes", "Seconds"].map((label) => (
          <div
            key={label}
            className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8]/90 px-2 py-3 sm:py-4 text-center shadow-sm"
          >
            <span className="block font-serif-luxury text-2xl sm:text-4xl font-semibold tabular-nums text-[#C5A46D]">
              --
            </span>
            <span className="mt-1 block text-[11px] uppercase tracking-widest text-[#76645B]">
              {label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (timeLeft.past) {
    return (
      <div className="py-4 px-6 rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8]/80 text-center">
        <p className="font-serif-luxury italic text-lg text-[#A66C72]">
          {language === "si"
            ? "සැමරුම් මොහොත උදා වී ඇත!"
            : "The Celebration Moment Has Arrived!"}
        </p>
      </div>
    );
  }

  const units = [
    { label: language === "si" ? "දින" : "Days", value: timeLeft.days },
    { label: language === "si" ? "පැය" : "Hours", value: timeLeft.hours },
    { label: language === "si" ? "මිනිත්තු" : "Minutes", value: timeLeft.minutes },
    { label: language === "si" ? "තත්පර" : "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-1.5 sm:gap-4 max-w-lg mx-auto">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8]/90 px-1 sm:px-2 py-2.5 sm:py-4 text-center shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <span
              className="block font-serif-luxury text-xl sm:text-4xl font-semibold tabular-nums"
              style={{ color: accentColor }}
            >
              {String(u.value).padStart(2, "0")}
            </span>
            <span className="mt-1 block text-[9px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest text-[#76645B] truncate">
              {u.label}
            </span>
          </div>
        ))}
      </div>
      {timeZone && (
        <p className="text-[11px] tracking-wider uppercase text-[#76645B]">
          {language === "si" ? "වේලා කලාපය" : "Timezone"}: {timeZone}
        </p>
      )}
    </div>
  );
}
