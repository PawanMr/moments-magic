"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Crown,
  Eye,
  Heart,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import {
  WEDDING_CATEGORIES,
  WEDDING_TEMPLATE_LIBRARY,
  type WeddingLibraryCategory,
  type WeddingPackageTier,
  type WeddingTemplateDesign,
} from "@/lib/templates/wedding-library";

function TemplateMiniCardVisual({
  design,
  coupleA = "Nadeesha",
  coupleB = "Dineth",
  dateLabel = "24 August 2027",
  venueLabel = "Galle Face Hotel, Colombo",
  large = false,
}: {
  design: WeddingTemplateDesign;
  coupleA?: string;
  coupleB?: string;
  dateLabel?: string;
  venueLabel?: string;
  large?: boolean;
}) {
  const frameClasses =
    design.frameStyle === "arch"
      ? "rounded-t-[999px] rounded-b-xl border"
      : design.frameStyle === "double-gold"
        ? "rounded-xl border-2 ring-1 ring-offset-4 ring-offset-transparent"
        : design.frameStyle === "scallop"
          ? "rounded-[2rem] border border-dashed"
          : design.frameStyle === "geometric"
            ? "rounded-none border-2"
            : "rounded-2xl border";

  const titleClass =
    design.fontStyle === "editorial-caps"
      ? "uppercase tracking-[0.14em] font-semibold"
      : design.fontStyle === "serif-italic"
        ? "italic font-normal"
        : "font-semibold tracking-tight";

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center text-center select-none ${
        large ? "min-h-[460px] p-7 rounded-[1.85rem]" : "aspect-[3/4] p-4 rounded-2xl"
      }`}
      style={{
        backgroundColor: design.palette.bg,
        color: design.palette.text,
      }}
    >
      {/* Subtle Background Artwork for Featured Categories */}
      {design.artwork && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={design.artwork}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 w-full h-full object-cover ${
            design.category === "floral-romantic"
              ? "opacity-45 object-left-top"
              : design.category === "animated-cinematic"
                ? "opacity-55 object-center"
                : "opacity-25 object-bottom"
          }`}
        />
      )}

      {/* Inner Styled Frame */}
      <div
        className={`relative z-10 w-full h-full flex flex-col items-center justify-center px-3 py-5 ${frameClasses}`}
        style={{
          backgroundColor: design.category === "animated-cinematic" ? "rgba(255,252,248,0.82)" : `${design.palette.card}E8`,
          borderColor: design.palette.accent,
          boxShadow: large ? "0 18px 40px -22px rgba(48,35,42,0.22)" : undefined,
        }}
      >
        <span
          className="text-[8px] sm:text-[9px] uppercase tracking-[0.26em] font-semibold"
          style={{ color: design.palette.primary }}
        >
          {design.category === "muslim-nikah"
            ? "Nikah Ceremony"
            : design.category === "catholic-church"
              ? "Holy Matrimony"
              : "Wedding Invitation"}
        </span>

        <div className="my-2.5 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-px w-6" style={{ backgroundColor: design.palette.accent }} />
          <Heart className="w-2.5 h-2.5 fill-current" style={{ color: design.palette.primary }} />
          <span className="h-px w-6" style={{ backgroundColor: design.palette.accent }} />
        </div>

        <p
          className={`font-serif-luxury leading-tight ${titleClass} ${
            large ? "text-3xl" : "text-lg sm:text-xl"
          }`}
          style={{ color: design.palette.primary }}
        >
          {coupleA}
          <span
            className="block italic font-normal my-0.5"
            style={{ color: design.palette.accent, fontSize: large ? "1.35rem" : "0.95rem" }}
          >
            &amp;
          </span>
          {coupleB}
        </p>

        <p
          className={`mt-3 font-medium ${large ? "text-xs" : "text-[9.5px]"}`}
          style={{ color: design.palette.text }}
        >
          {dateLabel}
        </p>
        <p
          className={`mt-0.5 opacity-80 ${large ? "text-[11px]" : "text-[8.5px]"}`}
          style={{ color: design.palette.text }}
        >
          {venueLabel}
        </p>

        {large && (
          <span
            className="mt-6 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FFFFFF] shadow-sm"
            style={{ backgroundColor: design.palette.primary }}
          >
            <Sparkles className="w-3 h-3" />
            {design.openingLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function WeddingLibraryClient() {
  const [selectedCategory, setSelectedCategory] = useState<"all" | WeddingLibraryCategory>("all");
  const [selectedPackage, setSelectedPackage] = useState<"all" | WeddingPackageTier>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewDesign, setPreviewDesign] = useState<WeddingTemplateDesign | null>(null);

  // Interactive Customizer State in Preview Modal
  const [customA, setCustomA] = useState("Kavinda");
  const [customB, setCustomB] = useState("Nethmi");
  const [customDate, setCustomDate] = useState("24 August 2027");
  const [customVenue, setCustomVenue] = useState("Galle Face Hotel, Colombo");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WEDDING_TEMPLATE_LIBRARY.filter((d) => {
      if (selectedCategory !== "all" && d.category !== selectedCategory) return false;
      if (selectedPackage !== "all" && d.packageTier !== selectedPackage) return false;
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.categoryLabel.toLowerCase().includes(q) &&
        !d.openingLabel.toLowerCase().includes(q) &&
        !d.packageLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, selectedPackage, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header Stats & Search Bar */}
      <div className="rounded-3xl border border-[#F0DCE3] bg-[#FFFFFF] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#81727A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 120 wedding designs (e.g. Kandyan, Nikah, Floral)..."
              className="w-full rounded-full border border-[#F0DCE3] bg-[#FFF9F8] pl-10 pr-4 py-2 text-sm text-[#30232A] focus:outline-none focus:border-[#C6537B]"
            />
          </div>
          <p className="text-xs font-semibold text-[#8D3155] px-3">
            Showing {filtered.length} of {WEDDING_TEMPLATE_LIBRARY.length} original designs
          </p>
        </div>

        {/* Wedding Package Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-[#F0DCE3]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#81727A] mr-1">
            Package:
          </span>
          {[
            { id: "all", label: "All Packages" },
            { id: "essential", label: "Essential" },
            { id: "signature", label: "Signature" },
            { id: "royal-luxe", label: "Royal Luxe" },
          ].map((pkg) => (
            <button
              key={pkg.id}
              type="button"
              onClick={() => setSelectedPackage(pkg.id as "all" | WeddingPackageTier)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedPackage === pkg.id
                  ? pkg.id === "royal-luxe"
                    ? "bg-[#8D3155] text-[#FFF9F8] shadow-sm"
                    : "bg-[#C6537B] text-[#FFFFFF] shadow-sm"
                  : "border border-[#F0DCE3] bg-[#FFFFFF] text-[#30232A] hover:border-[#C6537B]"
              }`}
            >
              {pkg.label}
            </button>
          ))}
        </div>

        {/* 10 Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "bg-[#C6537B] text-[#FFFFFF] shadow-sm"
                : "border border-[#F0DCE3] bg-[#FFF9F8] text-[#81727A] hover:border-[#C6537B] hover:text-[#8D3155]"
            }`}
          >
            All 120 Designs
          </button>
          {WEDDING_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-[#C6537B] text-[#FFFFFF] shadow-sm"
                  : "border border-[#F0DCE3] bg-[#FFF9F8] text-[#81727A] hover:border-[#C6537B] hover:text-[#8D3155]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive 120-Template Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((design) => (
          <article
            key={design.id}
            className="group rounded-3xl border border-[#F0DCE3] bg-[#FFFFFF] p-3 flex flex-col justify-between shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="relative">
              <TemplateMiniCardVisual design={design} />
              <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider shadow-sm ${
                    design.packageTier === "royal-luxe"
                      ? "bg-[#8D3155] text-[#FFF9F8]"
                      : design.packageTier === "signature"
                        ? "bg-[#C6537B] text-[#FFFFFF]"
                        : "bg-[#FFFFFF]/95 border border-[#C6A15B]/60 text-[#30232A]"
                  }`}
                >
                  {design.packageTier === "royal-luxe" && (
                    <Crown className="w-2.5 h-2.5 text-[#C6A15B]" />
                  )}
                  {design.packageLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDesign(design)}
                className="absolute bottom-3 right-3 rounded-full bg-[#FFFFFF]/95 border border-[#F0DCE3] px-3 py-1.5 text-[11px] font-semibold text-[#30232A] shadow-sm opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity inline-flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5 text-[#C6537B]" />
                Live Preview
              </button>
            </div>

            <div className="px-1.5 pt-3.5 pb-1 space-y-2.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C6A15B]">
                  {design.categoryLabel}
                </p>
                <h3 className="font-serif-luxury text-lg font-semibold text-[#30232A] leading-snug">
                  {design.name}
                </h3>
                <p className="text-[11px] text-[#81727A]">{design.openingLabel}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPreviewDesign(design)}
                  className="rounded-full border border-[#C6A15B] bg-[#FFFFFF] py-2 text-[11px] font-semibold text-[#30232A] hover:bg-[#F8E8ED] transition-colors inline-flex items-center justify-center gap-1"
                >
                  <Eye className="w-3 h-3 text-[#C6A15B]" />
                  Preview
                </button>
                <Link
                  href={`/order?template=${encodeURIComponent(design.slug)}&category=wedding${
                    design.requiresRoyalBespoke ? "&package=royal-bespoke-suite" : ""
                  }`}
                  className="rounded-full bg-[#C6537B] py-2 text-[11px] font-semibold text-[#FFFFFF] hover:bg-[#A83D65] transition-colors inline-flex items-center justify-center gap-1"
                >
                  <Wand2 className="w-3 h-3" />
                  Select
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Live Mobile Preview & Instant Customizer Modal */}
      {previewDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#30232A]/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewDesign.name}`}
        >
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2rem] border border-[#F0DCE3] bg-[#FFF9F8] p-5 sm:p-8 shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <button
              type="button"
              onClick={() => setPreviewDesign(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 p-2 rounded-full border border-[#F0DCE3] bg-[#FFFFFF] text-[#30232A] hover:bg-[#F8E8ED]"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Phone Frame Live Preview */}
            <div className="mx-auto w-full max-w-[300px] rounded-[2.25rem] border-[6px] border-[#8D3155] bg-[#8D3155] p-1 shadow-xl">
              <div className="rounded-[1.85rem] overflow-hidden bg-[#FFFFFF]">
                <TemplateMiniCardVisual
                  design={previewDesign}
                  coupleA={customA || "Kavinda"}
                  coupleB={customB || "Nethmi"}
                  dateLabel={customDate || "24 August 2027"}
                  venueLabel={customVenue || "Galle Face Hotel, Colombo"}
                  large
                />
              </div>
            </div>

            {/* Instant Personalization Controls */}
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
                  {previewDesign.categoryLabel}
                </p>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#30232A]">
                  {previewDesign.name}
                </h2>
                <p className="text-xs text-[#81727A] mt-1">
                  Try your own names &amp; event details in real time before selecting your package.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    value={customA}
                    onChange={(e) => setCustomA(e.target.value)}
                    placeholder="Groom / Partner 1"
                    className="rounded-xl border border-[#F0DCE3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#30232A]"
                  />
                  <input
                    value={customB}
                    onChange={(e) => setCustomB(e.target.value)}
                    placeholder="Bride / Partner 2"
                    className="rounded-xl border border-[#F0DCE3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#30232A]"
                  />
                </div>
                <input
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  placeholder="Wedding Date"
                  className="w-full rounded-xl border border-[#F0DCE3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#30232A]"
                />
                <input
                  value={customVenue}
                  onChange={(e) => setCustomVenue(e.target.value)}
                  placeholder="Venue"
                  className="w-full rounded-xl border border-[#F0DCE3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#30232A]"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <Link
                  href={`/order?template=${encodeURIComponent(previewDesign.slug)}&category=wedding${
                    previewDesign.requiresRoyalBespoke ? "&package=royal-bespoke-suite" : ""
                  }`}
                  className="w-full rounded-full bg-[#C6537B] py-3 text-sm font-semibold text-[#FFFFFF] text-center hover:bg-[#A83D65] transition-colors shadow-md"
                >
                  Use This Design In My Package
                </Link>
                {previewDesign.openingStyle === "royal-bespoke" && (
                  <Link
                    href="/i/kavinda-and-nethmi-wedding?style=royal-bespoke"
                    className="w-full rounded-full border border-[#8D3155] py-2.5 text-xs font-semibold text-[#8D3155] text-center hover:bg-[#F8E8ED] transition-colors"
                  >
                    Watch Cinematic Sunset Car Demo →
                  </Link>
                )}
                {previewDesign.openingStyle === "kandyan-walk" && (
                  <Link
                    href="/i/kavinda-and-nethmi-wedding?style=kandyan-walk"
                    className="w-full rounded-full border border-[#C6A15B] py-2.5 text-xs font-semibold text-[#30232A] text-center hover:bg-[#F8E8ED] transition-colors"
                  >
                    Watch Kandyan Couple Walk Demo →
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
