"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Eye, ImagePlus, Loader2, Monitor, Save, Send, Smartphone, Trash2 } from "lucide-react";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { sanitizeSlug } from "@/lib/security/sanitize";
import type {
  Invitation,
  InvitationConfig,
  InvitationStatus,
  Language,
  Order,
  OrderUpload,
  Template,
  TemplateType,
} from "@/types/database";

interface InvitationEditorProps {
  templates: Template[];
  invitations: Invitation[];
  initialOrder?: Order | null;
  initialOrderUploads?: OrderUpload[];
  initialInvitation?: Invitation | null;
  onSaved?: (inv: Invitation) => void;
}

function buildInitialInvitation(
  order?: Order | null,
  uploads: OrderUpload[] = [],
  existing?: Invitation | null,
  templates: Template[] = []
): {
  id?: string;
  order_id?: string | null;
  template_id?: string | null;
  customer_id?: string | null;
  slug: string;
  title: string;
  template_type: TemplateType;
  language: Language;
  status: InvitationStatus;
  config: InvitationConfig;
} {
  if (existing) {
    return {
      id: existing.id,
      order_id: existing.order_id,
      template_id: existing.template_id,
      customer_id: existing.customer_id,
      slug: existing.slug,
      title: existing.title,
      template_type: existing.template_type,
      language: existing.language,
      status: existing.status,
      config: existing.config,
    };
  }

  if (order) {
    const tpl = templates.find((t) => t.id === order.template_id);
    const defaultSlug = sanitizeSlug(
      `${order.event_person_name}-${order.event_type}-${order.order_number.slice(-4)}`
    );
    const typeCandidate = (tpl?.template_type ||
      (order.event_type === "greeting-cards" ? "greeting-card" : order.event_type) ||
      "birthday") as TemplateType;

    return {
      order_id: order.id,
      template_id: order.template_id,
      customer_id: order.customer_id,
      slug: defaultSlug,
      title: `${order.event_person_name}${order.partner_name ? ` & ${order.partner_name}` : ""} Invitation`,
      template_type: typeCandidate,
      language: order.preferred_language || "en",
      status: "draft",
      config: {
        eventTitle: "You Are Warmly Invited",
        eventTitleSi: "ඔබට සාදරයෙන් ආරාධනා",
        personName: order.event_person_name,
        partnerName: order.partner_name || undefined,
        eventDate: order.event_date,
        eventTime: order.event_time,
        venueName: order.event_venue,
        googleMapsUrl: order.google_maps_url || "",
        message: order.invitation_message,
        palette: tpl?.default_palette || {
          primary: "#C68F91",
          accent: "#C5A46D",
          background: "#FFFCF8",
          text: "#352923",
        },
        animationsEnabled: true,
        countdownEnabled: true,
        rsvpEnabled: true,
        musicTrack: "ivory-serenade",
        photos: uploads.length > 0 ? uploads.map((u) => u.file_url) : [tpl?.cover_image || "/images/hero-celebration.svg"],
      },
    };
  }

  return {
    slug: `celebration-${Date.now().toString().slice(-4)}`,
    title: "New Custom Invitation",
    template_type: "birthday",
    language: "en",
    status: "draft",
    config: {
      eventTitle: "Celebrate With Us",
      eventTitleSi: "අප හා එක්ව සමරන්න",
      personName: "Guest of Honor",
      eventDate: "2027-09-15",
      eventTime: "7:00 PM",
      venueName: "Colombo Grand Pavilion",
      googleMapsUrl: "",
      message: "Join us for an unforgettable evening of joy, music, and warm memories.",
      palette: {
        primary: "#C68F91",
        accent: "#C5A46D",
        background: "#FFFCF8",
        text: "#352923",
      },
      animationsEnabled: true,
      countdownEnabled: true,
      rsvpEnabled: true,
      musicTrack: "champagne-waltz",
      photos: ["/images/cat-birthday.svg"],
    },
  };
}

export function InvitationEditor({
  templates,
  invitations,
  initialOrder,
  initialOrderUploads,
  initialInvitation,
  onSaved,
}: InvitationEditorProps) {
  const router = useRouter();
  const [state, setState] = useState(() =>
    buildInitialInvitation(
      initialOrder,
      initialOrderUploads,
      initialInvitation,
      templates
    )
  );
  const [saving, setSaving] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoInput, setPhotoInput] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("files", f));
      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to upload photo.");
      } else {
        const urls = (data.uploads || []).map((u: { fileUrl: string }) => u.fileUrl);
        updateConfig({ photos: [...state.config.photos, ...urls] });
        setFeedback(`Uploaded ${urls.length} photo(s).`);
      }
    } catch {
      setError("Network error uploading photo.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const loadExistingInvitation = (invId: string) => {
    const found = invitations.find((i) => i.id === invId);
    if (!found) return;
    setState(buildInitialInvitation(null, [], found, templates));
    setFeedback(null);
    setError(null);
  };

  const updateConfig = (patch: Partial<InvitationConfig>) => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }));
  };

  const handleSave = async (targetStatus: InvitationStatus) => {
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const payload = { ...state, status: targetStatus };
      const res = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save invitation.");
      } else {
        setState((prev) => ({
          ...prev,
          id: data.invitation.id,
          slug: data.invitation.slug,
          status: data.invitation.status,
        }));
        setFeedback(
          targetStatus === "published"
            ? `Published live at /i/${data.invitation.slug}`
            : `Saved as ${targetStatus}.`
        );
        onSaved?.(data.invitation);
        router.refresh();
      }
    } catch {
      setError("Network error while saving invitation.");
    } finally {
      setSaving(false);
    }
  };

  const previewInvitation: Invitation = {
    id: state.id || "preview-id",
    order_id: state.order_id || null,
    template_id: state.template_id || null,
    customer_id: state.customer_id || null,
    slug: state.slug,
    title: state.title,
    template_type: state.template_type,
    language: state.language,
    status: state.status,
    is_demo: false,
    published_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    config: state.config,
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="luxury-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={state.id || ""}
            onChange={(e) => e.target.value && loadExistingInvitation(e.target.value)}
            className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-xs font-medium"
          >
            <option value="">Load existing invitation to edit...</option>
            {invitations.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.title} (/i/{inv.slug}) — {inv.status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowLivePreview(!showLivePreview)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] px-3.5 py-2 text-xs font-semibold"
          >
            <Eye className="w-3.5 h-3.5 text-[#A66C72]" />
            <span>{showLivePreview ? "Hide Live Preview" : "Show Live Preview"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-semibold"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Draft</span>
          </button>

          {state.status === "published" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("unpublished")}
              className="rounded-full border border-[#A66C72] text-[#A66C72] px-4 py-2 text-xs font-semibold"
            >
              Unpublish
            </button>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("published")}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] px-5 py-2 text-xs font-semibold shadow-sm"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{state.status === "published" ? "Update & Republish" : "Publish Invitation"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-2xl bg-[#F6EDE5] border border-[#C5A46D] px-4 py-3 text-sm text-[#352923] flex flex-wrap items-center justify-between gap-2">
          <span>{feedback}</span>
          {state.status === "published" && (
            <a
              href={`/i/${state.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#A66C72] underline"
            >
              Open /i/{state.slug} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      <div className={`grid grid-cols-1 ${showLivePreview ? "xl:grid-cols-12" : ""} gap-6`}>
        {/* Editor Controls */}
        <div className={`${showLivePreview ? "xl:col-span-5" : ""} luxury-card rounded-3xl p-6 space-y-4`}>
          <h3 className="font-serif-luxury text-xl font-semibold border-b border-[#E7D8CB] pb-2">
            Visual Invitation Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Unique URL Slug (/i/...)
              </label>
              <input
                value={state.slug}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, slug: sanitizeSlug(e.target.value) }))
                }
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Template Type
              </label>
              <select
                value={state.template_type}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    template_type: e.target.value as TemplateType,
                  }))
                }
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              >
                <option value="birthday">Birthday</option>
                <option value="wedding">Wedding</option>
                <option value="anniversary">Anniversary</option>
                <option value="baby-shower">Baby Shower</option>
                <option value="graduation">Graduation</option>
                <option value="engagement">Engagement</option>
                <option value="greeting-card">Greeting Card</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Invitation Title (SEO &amp; Dashboard)
              </label>
              <input
                value={state.title}
                onChange={(e) => setState((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            {state.template_type === "wedding" && (
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                  Wedding Entrance Style
                </label>
                <select
                  value={state.config.entranceStyle || "kandyan-walk"}
                  onChange={(e) =>
                    updateConfig({
                      entranceStyle: e.target.value as "kandyan-walk" | "wax-envelope" | "royal-bespoke",
                    })
                  }
                  className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
                >
                  <option value="kandyan-walk">Kandyan Couple Walking Entrance</option>
                  <option value="royal-bespoke">Royal Bespoke — Cinematic Sunset Car</option>
                  <option value="wax-envelope">Classic 3D Wax-Seal Envelope</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Primary Language
              </label>
              <select
                value={state.language}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, language: e.target.value as Language }))
                }
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="si">Sinhala (සිංහල)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Background Music
              </label>
              <select
                value={state.config.musicTrack}
                onChange={(e) =>
                  updateConfig({
                    musicTrack: e.target.value as InvitationConfig["musicTrack"],
                  })
                }
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              >
                <option value="champagne-waltz">Champagne Waltz</option>
                <option value="ivory-serenade">Ivory Serenade</option>
                <option value="candlelight-nocturne">Candlelight Nocturne</option>
                <option value="starlight-lullaby">Starlight Lullaby</option>
                <option value="none">No Music</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Event Heading (EN)
              </label>
              <input
                value={state.config.eventTitle}
                onChange={(e) => updateConfig({ eventTitle: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Event Heading (SI)
              </label>
              <input
                value={state.config.eventTitleSi || ""}
                onChange={(e) => updateConfig({ eventTitleSi: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Person Name
              </label>
              <input
                value={state.config.personName}
                onChange={(e) => updateConfig({ personName: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Partner Name (Optional)
              </label>
              <input
                value={state.config.partnerName || ""}
                onChange={(e) => updateConfig({ partnerName: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={state.config.eventDate}
                onChange={(e) => updateConfig({ eventDate: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Event Time
              </label>
              <input
                value={state.config.eventTime}
                onChange={(e) => updateConfig({ eventTime: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Venue Name &amp; Address
              </label>
              <input
                value={state.config.venueName}
                onChange={(e) => updateConfig({ venueName: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Google Maps URL
              </label>
              <input
                value={state.config.googleMapsUrl || ""}
                onChange={(e) => updateConfig({ googleMapsUrl: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Message (EN)
              </label>
              <textarea
                rows={3}
                value={state.config.message}
                onChange={(e) => updateConfig({ message: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B] mb-1">
                Message (SI)
              </label>
              <textarea
                rows={2}
                value={state.config.messageSi || ""}
                onChange={(e) => updateConfig({ messageSi: e.target.value })}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Theme Colors */}
          <div className="grid grid-cols-4 gap-2 pt-2">
            {(["primary", "accent", "background", "text"] as const).map((key) => (
              <label key={key} className="text-center space-y-1">
                <span className="block text-[10px] uppercase text-[#76645B]">{key}</span>
                <input
                  type="color"
                  value={state.config.palette[key]}
                  onChange={(e) =>
                    updateConfig({
                      palette: { ...state.config.palette, [key]: e.target.value },
                    })
                  }
                  className="w-full h-9 rounded-lg border border-[#E7D8CB] cursor-pointer"
                />
              </label>
            ))}
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={state.config.animationsEnabled}
                onChange={(e) => updateConfig({ animationsEnabled: e.target.checked })}
              />
              <span>Animations</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={state.config.countdownEnabled}
                onChange={(e) => updateConfig({ countdownEnabled: e.target.checked })}
              />
              <span>Countdown</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={state.config.rsvpEnabled}
                onChange={(e) => updateConfig({ rsvpEnabled: e.target.checked })}
              />
              <span>RSVP Form</span>
            </label>
          </div>

          {/* Photo URL + Real Upload */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#76645B]">
                Photos ({state.config.photos.length})
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-full border border-[#C5A46D] bg-[#F6EDE5] px-3 py-1 text-[11px] font-semibold text-[#352923] hover:bg-[#eddcd0]">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleUploadPhotos}
                  className="sr-only"
                />
                {uploadingPhoto ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <ImagePlus className="w-3 h-3 text-[#A66C72]" />
                )}
                <span>Upload Image</span>
              </label>
            </div>
            <div className="flex gap-2">
              <input
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                placeholder="/images/couple-demo-1.svg or uploaded URL"
                className="flex-1 rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!photoInput.trim()) return;
                  updateConfig({ photos: [...state.config.photos, photoInput.trim()] });
                  setPhotoInput("");
                }}
                className="rounded-xl bg-[#352923] text-[#FFFCF8] px-3 py-1.5 text-xs font-semibold"
              >
                Add
              </button>
            </div>
            {state.config.photos.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {state.config.photos.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative w-14 h-14 rounded-lg overflow-hidden border border-[#E7D8CB] bg-[#F6EDE5]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Remove photo ${idx + 1}`}
                      onClick={() =>
                        updateConfig({
                          photos: state.config.photos.filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-[#352923]/80 text-[#FFFCF8]"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Real-time Live Preview with Desktop / Mobile Frame Toggle */}
        {showLivePreview && (
          <div className="xl:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#F0DCE3] bg-[#FFFFFF] px-4 py-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6537B]">
                Live Preview
              </span>
              <div className="inline-flex items-center gap-1 rounded-full border border-[#F0DCE3] bg-[#FFF9F8] p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    previewDevice === "desktop"
                      ? "bg-[#C6537B] text-[#FFF9F8]"
                      : "text-[#81727A] hover:text-[#C6537B]"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    previewDevice === "mobile"
                      ? "bg-[#C6537B] text-[#FFF9F8]"
                      : "text-[#81727A] hover:text-[#C6537B]"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Mobile
                </button>
              </div>
            </div>
            <div
              className={
                previewDevice === "mobile"
                  ? "mx-auto w-full max-w-[390px] rounded-[2.25rem] border-[6px] border-[#C6537B] bg-[#C6537B] p-1 shadow-2xl overflow-hidden"
                  : "w-full"
              }
            >
              <div className={previewDevice === "mobile" ? "rounded-[1.75rem] overflow-hidden bg-[#FFF9F8]" : ""}>
                <InvitationExperience
                  invitation={previewInvitation}
                  embedded
                  isPreviewOnly
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
