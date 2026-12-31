"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Crown, Eye, Sparkles, Wand2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

interface SignatureDesign {
  slug: string;
  title: string;
  titleSi: string;
  subtitle: string;
  image: string;
  packageLabel: "Essential" | "Signature" | "Royal Luxe";
  packageSlug: string;
  demoHref: string;
}

const SIGNATURE_DESIGNS: SignatureDesign[] = [
  {
    slug: "kandyan-mandala-crest",
    title: "Kandyan Mandala Crest",
    titleSi: "කඳුරට රන් මණ්ඩල",
    subtitle: "Maroon & gold Nilame couple framed in a scalloped lotus medallion",
    image: "/images/wedding/templates/kandyan-mandala-crest.jpg",
    packageLabel: "Signature",
    packageSlug: "signature-experience",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=kandyan-mandala-crest",
  },
  {
    slug: "royal-crimson-poruwa",
    title: "Royal Crimson Poruwa",
    titleSi: "රාජකීය පෝරු මංගල්‍යය",
    subtitle: "Carved red & gold Poruwa pavilion with swans, elephants & brass pahana",
    image: "/images/wedding/templates/royal-crimson-poruwa.jpg",
    packageLabel: "Royal Luxe",
    packageSlug: "royal-bespoke-suite",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=royal-crimson-poruwa",
  },
  {
    slug: "olive-linen-envelope",
    title: "Olive & Gold Wax Seal",
    titleSi: "ඔලිව් සහ රන් මුද්‍රාව",
    subtitle: "Muted sage linen envelope, botanical gold seal & white garden roses",
    image: "/images/wedding/templates/olive-linen-envelope.jpg",
    packageLabel: "Essential",
    packageSlug: "essential-elegance",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=olive-linen-envelope",
  },
  {
    slug: "watercolor-couple-walk",
    title: "Watercolor Forever Walk",
    titleSi: "සදාකාලික දිය සායම් ගමන",
    subtitle: "Fine-art watercolor bride & groom walking hand-in-hand in silk attire",
    image: "/images/wedding/templates/watercolor-couple-walk.jpg",
    packageLabel: "Signature",
    packageSlug: "signature-experience",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=watercolor-couple-walk",
  },
  {
    slug: "emerald-garden-rings",
    title: "Emerald Garden & Rings",
    titleSi: "එමරල්ඩ් උද්‍යාන මංගල්‍යය",
    subtitle: "Deep forest emerald, ivory roses & golden rings for garden or Nikah vows",
    image: "/images/wedding/templates/emerald-garden-rings.jpg",
    packageLabel: "Essential",
    packageSlug: "essential-elegance",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=emerald-garden-rings",
  },
  {
    slug: "black-gold-nilame",
    title: "Black & Gold Nilame Suite",
    titleSi: "කළු සහ රන් නිලමේ",
    subtitle: "Regal black velvet gold-embroidered Mul Anduma & lace Osariya bride",
    image: "/images/wedding/templates/black-gold-nilame.jpg",
    packageLabel: "Royal Luxe",
    packageSlug: "royal-bespoke-suite",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=black-gold-nilame",
  },
  {
    slug: "royal-sunset-vintage-car",
    title: "Sunset Vintage Car Cinema",
    titleSi: "සැන්දෑ වින්ටේජ් රථ දසුන",
    subtitle: "Animated golden-hour sunset drive with waving Kandyan bride & groom",
    image: "/images/wedding/royal-sunset-bg.jpg",
    packageLabel: "Royal Luxe",
    packageSlug: "royal-bespoke-suite",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=royal-sunset-vintage-car",
  },
  {
    slug: "kandyan-poruwa-watercolor",
    title: "Ivory Poruwa Watercolor",
    titleSi: "ඇත්දළ පෝරු දිය සායම්",
    subtitle: "Soft blush orchid corners, Poruwa pavilion & live golden countdown",
    image: "/images/wedding/poruwa-pavilion.png",
    packageLabel: "Signature",
    packageSlug: "signature-experience",
    demoHref: "/i/kavinda-and-nethmi-wedding?design=kandyan-poruwa-watercolor",
  },
];

export function SignatureWeddingCollection() {
  const { language } = useI18n();
  const isSi = language === "si";
  const [selected, setSelected] = useState<SignatureDesign | null>(null);

  return (
    <section
      id="signature-weddings"
      className="py-16 sm:py-24 bg-[#FFFFFF] border-y border-[#F0DCE3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A15B]/50 bg-[#FFF9F8] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D3155]">
            <Sparkles className="w-3 h-3 text-[#C6A15B]" />
            {isSi ? "විශේෂ මංගල නිර්මාණ එකතුව" : "Illustrated Wedding Collection"}
          </span>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#30232A]">
            {isSi
              ? "සැබවින්ම වෙනස්, සුඛෝපභෝගී මංගල ආරාධනා"
              : "Genuinely Distinct Wedding Designs"}
          </h2>
          <p className="text-sm sm:text-base text-[#81727A]">
            {isSi
              ? "සෑම නිර්මාණයක්ම වෙනම කලාත්මක චිත්‍ර, වර්ණ සහ සජීවීකරණ සමඟින්."
              : "Every single template features its own original illustration, mood, and animated reveal — never a copy-paste card."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SIGNATURE_DESIGNS.map((design) => (
            <article
              key={design.slug}
              className="group rounded-3xl border border-[#F0DCE3] bg-[#FFF9F8] overflow-hidden flex flex-col shadow-sm hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#FFF9F8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={design.image}
                  alt={design.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <span
                  className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                    design.packageLabel === "Royal Luxe"
                      ? "bg-[#8D3155] text-[#FFF9F8]"
                      : design.packageLabel === "Signature"
                        ? "bg-[#C6537B] text-[#FFFFFF]"
                        : "bg-[#FFFFFF]/95 border border-[#C6A15B]/70 text-[#30232A]"
                  }`}
                >
                  {design.packageLabel === "Royal Luxe" && (
                    <Crown className="w-3 h-3 text-[#C6A15B]" />
                  )}
                  {design.packageLabel}
                </span>

                <button
                  type="button"
                  onClick={() => setSelected(design)}
                  className="absolute bottom-3 right-3 rounded-full bg-[#FFFFFF]/95 border border-[#F0DCE3] px-3 py-1.5 text-[11px] font-semibold text-[#30232A] shadow-sm opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5 text-[#C6537B]" />
                  Preview
                </button>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 bg-[#FFFFFF]">
                <div>
                  <h3 className="font-serif-luxury text-lg font-semibold text-[#30232A]">
                    {isSi ? design.titleSi : design.title}
                  </h3>
                  <p className="text-xs text-[#81727A] mt-1 line-clamp-2">
                    {design.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href={design.demoHref}
                    className="rounded-full border border-[#C6A15B] py-2 text-[11px] font-semibold text-[#30232A] text-center hover:bg-[#F8E8ED] transition-colors inline-flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3 h-3 text-[#C6A15B]" />
                    Demo
                  </Link>
                  <Link
                    href={`/order?template=${encodeURIComponent(design.slug)}&category=wedding&package=${encodeURIComponent(design.packageSlug)}`}
                    className="rounded-full bg-[#C6537B] py-2 text-[11px] font-semibold text-[#FFFFFF] text-center hover:bg-[#A83D65] transition-colors inline-flex items-center justify-center gap-1"
                  >
                    <Wand2 className="w-3 h-3" />
                    Select
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* High-Res Artwork Quick Preview Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#30232A]/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-[2rem] border border-[#F0DCE3] bg-[#FFF9F8] p-5 sm:p-7 shadow-2xl grid grid-cols-1 sm:grid-cols-2 gap-6 items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 p-2 rounded-full border border-[#F0DCE3] bg-[#FFFFFF] text-[#30232A] hover:bg-[#F8E8ED]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="rounded-2xl overflow-hidden border border-[#F0DCE3] bg-[#FFFFFF] shadow-md aspect-[3/4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.image}
                alt={selected.title}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="space-y-4">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E8ED] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8D3155]">
                {selected.packageLabel} Package
              </span>
              <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#30232A]">
                {isSi ? selected.titleSi : selected.title}
              </h3>
              <p className="text-sm text-[#81727A] leading-relaxed">{selected.subtitle}</p>
              <div className="space-y-2.5 pt-2">
                <Link
                  href={`/order?template=${encodeURIComponent(selected.slug)}&category=wedding&package=${encodeURIComponent(selected.packageSlug)}`}
                  className="block w-full rounded-full bg-[#C6537B] py-3 text-sm font-semibold text-[#FFFFFF] text-center hover:bg-[#A83D65] transition-colors shadow-md"
                >
                  Select This Design
                </Link>
                <Link
                  href={selected.demoHref}
                  className="block w-full rounded-full border border-[#C6A15B] py-2.5 text-xs font-semibold text-[#30232A] text-center hover:bg-[#F8E8ED] transition-colors"
                >
                  Open Live Animated Demo →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
