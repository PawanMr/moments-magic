"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { Language, RsvpAttendance } from "@/types/database";

interface RsvpSectionProps {
  invitationId: string;
  accentColor: string;
  languageOverride?: Language;
  isPreviewOnly?: boolean;
}

export function RsvpSection({
  invitationId,
  accentColor,
  languageOverride,
  isPreviewOnly = false,
}: RsvpSectionProps) {
  const { t, language: ctxLang } = useI18n();
  const lang = languageOverride || ctxLang;
  const copy = lang === "si"
    ? {
        heading: "පැමිණීම තහවුරු කරන්න (RSVP)",
        subheading: "ඔබට මෙම සැමරුමට සහභාගී විය හැකිදැයි අපට දන්වන්න.",
        guestName: "ඔබේ සම්පූර්ණ නම",
        guestEmail: "විද්‍යුත් තැපෑල (විකල්ප)",
        attendance: "ඔබ සහභාගී වන්නේද?",
        yes: "ඔව්, මම සහභාගී වෙමි.",
        no: "කණගාටුයි, මට සහභාගී විය නොහැක.",
        maybe: "බොහෝ විට සහභාගී වෙමි.",
        attendeeCount: "සහභාගී වන පිරිස",
        message: "සුභ පැතුම් හෝ විශේෂ සටහන් (විකල්ප)",
        submit: "RSVP තහවුරු කරන්න",
        thankYou: "ස්තූතියි! ඔබේ RSVP ප්‍රතිචාරය සටහන් කර ගන්නා ලදී.",
      }
    : {
        heading: t.rsvp.heading,
        subheading: t.rsvp.subheading,
        guestName: t.rsvp.guestName,
        guestEmail: t.rsvp.guestEmail,
        attendance: t.rsvp.attendance,
        yes: t.rsvp.yes,
        no: t.rsvp.no,
        maybe: t.rsvp.maybe,
        attendeeCount: t.rsvp.attendeeCount,
        message: t.rsvp.message,
        submit: t.actions.submitRsvp,
        thankYou: t.rsvp.thankYou,
      };

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [attendance, setAttendance] = useState<RsvpAttendance>("yes");
  const [attendeeCount, setAttendeeCount] = useState(1);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreviewOnly) {
      setError("Live RSVP submissions are enabled on published invitation URLs.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId,
          guestName,
          guestEmail: guestEmail || undefined,
          attendance,
          attendeeCount: attendance === "no" ? 1 : attendeeCount,
          message: message || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit RSVP. Please check your details.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error while sending RSVP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-[#E7D8CB] bg-[#FFFCF8] p-8 text-center space-y-3 shadow-sm">
        <CheckCircle2 className="w-12 h-12 mx-auto text-[#A66C72]" />
        <h3 className="font-serif-luxury text-2xl text-[#352923]">{copy.thankYou}</h3>
        <p className="text-sm text-[#76645B]">
          {guestName} — {attendance === "yes" ? `${attendeeCount} guest(s)` : attendance}
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setGuestName("");
            setGuestEmail("");
            setMessage("");
          }}
          className="text-xs underline text-[#A66C72] hover:text-[#352923]"
        >
          Send another response
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E7D8CB] bg-[#FFFCF8] p-6 sm:p-8 shadow-sm space-y-5 text-left"
    >
      <div className="text-center space-y-1">
        <h3 className="font-serif-luxury text-2xl sm:text-3xl text-[#352923]">
          {copy.heading}
        </h3>
        <p className="text-sm text-[#76645B]">{copy.subheading}</p>
      </div>

      {error && (
        <div className="rounded-xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
            {copy.guestName} *
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="e.g. Dilshan Fernando"
            className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
            {copy.guestEmail}
          </label>
          <input
            type="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            placeholder="guest@example.com"
            className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-2">
          {copy.attendance}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              { val: "yes", label: copy.yes },
              { val: "maybe", label: copy.maybe },
              { val: "no", label: copy.no },
            ] as const
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setAttendance(opt.val)}
              className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                attendance === opt.val
                  ? "border-[#A66C72] bg-[#F6EDE5] text-[#352923] shadow-sm"
                  : "border-[#E7D8CB] bg-[#FFFCF8] text-[#76645B] hover:border-[#C5A46D]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {attendance !== "no" && (
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
            {copy.attendeeCount}
          </label>
          <select
            value={attendeeCount}
            onChange={(e) => setAttendeeCount(Number(e.target.value))}
            className="w-full sm:w-48 rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1.5">
          {copy.message}
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your warm wishes..."
          className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        style={{ backgroundColor: accentColor }}
        className="w-full py-3.5 rounded-full text-[#FFFCF8] font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 disabled:opacity-60 transition-opacity"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        <span>{copy.submit}</span>
      </button>
    </form>
  );
}
