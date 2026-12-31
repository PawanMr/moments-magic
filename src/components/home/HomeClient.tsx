"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { TemplateCard } from "@/components/catalog/TemplateCard";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import type { Category, Faq, Invitation, Package, Template } from "@/types/database";

interface HomeClientProps {
  categories: Category[];
  featuredTemplates: Template[];
  packages: Package[];
  faqs: Faq[];
  demoInvitation: Invitation | null;
  heroContent?: {
    headline_en?: string;
    headline_si?: string;
    subheadline_en?: string;
    subheadline_si?: string;
  };
  contactInfo?: {
    email?: string;
    phone_lk?: string;
    whatsapp?: string;
    studio_hours?: string;
  };
}

const DEMO_TESTIMONIALS = [
  {
    id: "demo-review-1",
    name: "Sample Showcase — Colombo Wedding",
    event: "Royal Bespoke Wedding Suite",
    quoteEn:
      "Illustrative example: Guests in London, Melbourne, and Colombo opened our wax-sealed bilingual invitation over WhatsApp and RSVPed in seconds.",
    quoteSi:
      "ආදර්ශන සටහන: ලන්ඩන්, මෙල්බර්න් සහ කොළඹ සිටි අමුත්තන් WhatsApp හරහා ඉතා පහසුවෙන් RSVP තහවුරු කළහ.",
  },
  {
    id: "demo-review-2",
    name: "Sample Showcase — 25th Birthday Soirée",
    event: "Signature Experience",
    quoteEn:
      "Illustrative example: The envelope reveal, ambient music, and confetti animation felt like sending a real luxury keepsake.",
    quoteSi:
      "ආදර්ශන සටහන: ලියුම් කවර විවෘත කිරීමේ සජීවීකරණය සහ සංගීතය අමුත්තන්ට අමතක නොවන අත්දැකීමක් විය.",
  },
  {
    id: "demo-review-3",
    name: "Sample Showcase — Baby Shower",
    event: "Essential Elegance",
    quoteEn:
      "Illustrative example: Having both English and Sinhala details in one warm pastel link made planning effortless for both families.",
    quoteSi:
      "ආදර්ශන සටහන: ඉංග්‍රීසි සහ සිංහල භාෂා දෙකෙන්ම විස්තර තිබීම පවුලේ සැමට ඉතා පහසුවක් විය.",
  },
];

export function HomeClient({
  categories,
  featuredTemplates,
  packages,
  faqs,
  demoInvitation,
  heroContent,
  contactInfo,
}: HomeClientProps) {
  const { language, t, formatPrice } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  const heroHeadline =
    language === "si"
      ? heroContent?.headline_si || t.hero.headline
      : heroContent?.headline_en || t.hero.headline;
  const heroSubheadline =
    language === "si"
      ? heroContent?.subheadline_si || t.hero.subheadline
      : heroContent?.subheadline_en || t.hero.subheadline;

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <main>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFCF8] via-[#FAF1EC]/85 to-[#FFFCF8] pt-10 pb-16 sm:pt-16 sm:pb-24">
        {/* Subtle Ambient Glows */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#E8C5C8]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-16 -right-24 w-96 h-96 rounded-full bg-[#DFC89F]/22 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="luxury-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-[#A66C72] shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A46D]" />
              {t.hero.badge}
            </span>

            <h1 className="font-serif-luxury text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-tight text-[#352923] leading-[1.08]">
              {heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-[#6E5C53] leading-relaxed max-w-xl">
              {heroSubheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/order"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] px-7 py-3.5 text-sm font-semibold text-[#FFFCF8] shadow-[0_14px_30px_-14px_rgba(166,108,114,0.55)] hover:-translate-y-0.5 hover:opacity-95 transition-all"
              >
                <Wand2 className="w-4 h-4" />
                <span>{t.hero.createBtn}</span>
              </Link>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 rounded-full border border-[#DFCCB9] bg-[#FFFCF8] px-7 py-3.5 text-sm font-semibold text-[#352923] shadow-sm hover:border-[#C5A46D] hover:bg-[#F6EDE5]/60 transition-all"
              >
                <span>{t.hero.exploreBtn}</span>
                <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
              </Link>
            </div>

            {/* SaaS Trust Strip */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl border-t border-[#E7D8CB]/75">
              {[
                { label: "Bilingual", sub: "EN & සිංහල" },
                { label: "Animated", sub: "Envelope & Cast" },
                { label: "Live RSVP", sub: "Guest Tracking" },
                { label: "Turnaround", sub: "24–48 Hours" },
              ].map((stat) => (
                <div key={stat.label} className="space-y-0.5">
                  <p className="font-serif-luxury text-sm font-semibold text-[#352923]">
                    {stat.label}
                  </p>
                  <p className="text-[11px] text-[#76645B]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Interactive Multi-Layer Hero Showcase */}
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[2.5rem] border border-[#E2CEBF] bg-gradient-to-b from-[#FAF0EE] via-[#FFFCF8] to-[#F6ECE7] p-5 sm:p-7 shadow-[0_32px_80px_-34px_rgba(53,41,35,0.28)] overflow-hidden">
              {/* Watercolor Orchid Corners */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/watercolor-orchid-corner.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-0 left-0 w-28 sm:w-36 opacity-85"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/watercolor-orchid-corner.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-0 right-0 w-28 sm:w-36 -scale-x-100 opacity-85"
              />

              <div className="relative z-10 text-center space-y-2 pt-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A66C72]">
                  {language === "si" ? "සජීවී ආදර්ශන ආරාධනාව" : "Featured Interactive Experience"}
                </p>
                <p className="font-serif-luxury italic text-2xl sm:text-3xl text-[#352923]">
                  Kavinda <span className="not-italic text-[#C5A46D]">&amp;</span> Nethmi
                </p>
              </div>

              {/* Watercolor Poruwa Pavilion Preview */}
              <div className="relative z-10 mt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wedding/poruwa-pavilion.png"
                  alt="Interactive Sri Lankan Kandyan Wedding Poruwa preview"
                  className="w-full h-auto rounded-2xl select-none"
                />
              </div>

              {/* Interactive Open Live Sample Pill */}
              <Link
                href="/i/kavinda-and-nethmi-wedding"
                className="relative z-20 -mt-3 sm:-mt-5 mx-auto max-w-md luxury-glass rounded-2xl px-5 py-3.5 shadow-lg flex items-center justify-between gap-4 hover:border-[#C5A46D] hover:-translate-y-0.5 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex -space-x-2 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/wedding/kandyan-groom-walk.png"
                      alt=""
                      className="w-9 h-9 rounded-full object-contain bg-[#FAF0EE] border border-[#E7D8CB]"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/wedding/kandyan-bride-walk.png"
                      alt=""
                      className="w-9 h-9 rounded-full object-contain bg-[#FAF0EE] border border-[#E7D8CB]"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-[#A66C72] font-semibold">
                      {language === "si" ? "සජීවීව බලන්න" : "Open Animated Demo"}
                    </span>
                    <span className="block text-sm font-semibold text-[#352923] truncate">
                      Kandyan Wedding Suite
                    </span>
                  </div>
                </div>
                <span className="w-9 h-9 rounded-full bg-[#352923] flex items-center justify-center text-[#C5A46D] shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
              {t.sections.categoriesTitle}
            </h2>
            <p className="text-[#76645B] text-sm sm:text-base max-w-2xl">
              {t.sections.categoriesSubtitle}
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A66C72] hover:text-[#352923]"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.slice(0, 7).map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group luxury-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-[16/10] bg-[#F6EDE5] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.cover_image}
                  alt={language === "si" ? cat.name_si : cat.name_en}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <h3 className="font-serif-luxury text-xl font-semibold text-[#352923] group-hover:text-[#A66C72] transition-colors">
                  {language === "si" ? cat.name_si : cat.name_en}
                </h3>
                <p className="text-xs text-[#76645B] line-clamp-2">
                  {language === "si" ? cat.description_si : cat.description_en}
                </p>
              </div>
            </Link>
          ))}
          <Link
            href="/order"
            className="group luxury-card rounded-3xl overflow-hidden flex flex-col justify-between p-6 border-dashed border-[#C5A46D]/70 bg-gradient-to-br from-[#F6EDE5]/70 to-[#FFFCF8] hover:-translate-y-1 transition-all duration-300"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-full bg-[#352923] text-[#C5A46D] flex items-center justify-center">
                <Wand2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif-luxury text-xl font-semibold text-[#352923] group-hover:text-[#A66C72] transition-colors">
                {language === "si" ? "විශේෂ නිර්මාණ" : "Custom Event Suite"}
              </h3>
              <p className="text-xs text-[#76645B] leading-relaxed">
                {language === "si"
                  ? "ඔබේ උත්සවයට ගැලපෙන වර්ණ සහ සජීවීකරණ සමඟ අභිරුචි ආරාධනාවක්."
                  : "Planning a bespoke celebration? Tailor colors, music, and bilingual text from scratch."}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A66C72]">
              <span>{t.hero.createBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* POPULAR INVITATION DESIGNS */}
      <section className="py-16 sm:py-20 bg-[#F6EDE5]/45 border-y border-[#E7D8CB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
                {t.sections.popularTitle}
              </h2>
              <p className="text-[#76645B] text-sm sm:text-base max-w-2xl">
                {t.sections.popularSubtitle}
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A66C72] hover:text-[#352923]"
            >
              <span>Browse Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTemplates.slice(0, 6).map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                category={categoryMap.get(tpl.category_id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE INVITATION DEMONSTRATION */}
      {demoInvitation && (
        <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6EDE5] border border-[#E7D8CB] px-3.5 py-1 text-xs font-semibold text-[#A66C72]">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A46D]" />
              Live Interactive Experience
            </span>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
              {t.sections.interactiveDemoTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#76645B]">
              {t.sections.interactiveDemoSubtitle}
            </p>
          </div>

          <InvitationExperience invitation={demoInvitation} embedded />

          <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs">
            <Link
              href="/i/emma-25th-birthday"
              className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 font-medium hover:border-[#C5A46D]"
            >
              Birthday Demo (/i/emma-25th-birthday)
            </Link>
            <Link
              href="/i/kavinda-and-nethmi-wedding"
              className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 font-medium hover:border-[#C5A46D]"
            >
              Wedding Demo (/i/kavinda-and-nethmi-wedding)
            </Link>
            <Link
              href="/i/rohan-and-amaya-anniversary"
              className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 font-medium hover:border-[#C5A46D]"
            >
              Anniversary Demo
            </Link>
            <Link
              href="/i/baby-arav-shower"
              className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 font-medium hover:border-[#C5A46D]"
            >
              Baby Shower Demo
            </Link>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="py-16 sm:py-20 bg-[#352923] text-[#F6EDE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
              {t.sections.howItWorksTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#F6EDE5]/75">
              {t.sections.howItWorksSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: t.steps.step1Title, desc: t.steps.step1Desc },
              { title: t.steps.step2Title, desc: t.steps.step2Desc },
              { title: t.steps.step3Title, desc: t.steps.step3Desc },
              { title: t.steps.step4Title, desc: t.steps.step4Desc },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-3xl border border-[#4D3D35] bg-[#40322B]/80 p-6 space-y-3"
              >
                <div className="w-8 h-1 rounded-full bg-[#C5A46D]" />
                <h3 className="font-serif-luxury text-xl font-semibold text-[#FFFCF8]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#F6EDE5]/75 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PACKAGES */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
          <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
            {t.sections.packagesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#76645B]">
            {t.sections.packagesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {packages.map((pkg) => {
            const features = language === "si" ? pkg.features_si : pkg.features_en;
            return (
              <div
                key={pkg.id}
                className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between border transition-shadow ${
                  pkg.is_popular
                    ? "border-[#C5A46D] bg-gradient-to-b from-[#FFFCF8] to-[#F6EDE5] shadow-xl ring-1 ring-[#C5A46D]/30"
                    : "border-[#E7D8CB] bg-[#FFFCF8] shadow-sm"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-luxury text-2xl font-semibold">
                      {language === "si" ? pkg.name_si : pkg.name_en}
                    </h3>
                    {pkg.is_popular && (
                      <span className="rounded-full bg-[#A66C72] text-[#FFFCF8] px-3 py-1 text-[11px] font-semibold shrink-0 whitespace-nowrap">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#76645B]">
                    {language === "si" ? pkg.description_si : pkg.description_en}
                  </p>
                  <div className="pt-2">
                    <span className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#352923]">
                      {formatPrice(pkg.price_lkr, pkg.price_usd, pkg.discount_percent)}
                    </span>
                    {pkg.discount_percent > 0 && (
                      <span className="ml-2 text-xs font-semibold text-[#A66C72]">
                        Save {pkg.discount_percent}%
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-[#E7D8CB]">
                    {features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#352923]/90">
                        <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/order?package=${encodeURIComponent(pkg.slug)}`}
                  className={`mt-8 w-full text-center rounded-full py-3.5 text-sm font-semibold transition-all ${
                    pkg.is_popular
                      ? "bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] shadow-md hover:opacity-95"
                      : "bg-[#352923] text-[#FFFCF8] hover:bg-[#4b3b32]"
                  }`}
                >
                  {t.actions.selectPackage}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ILLUSTRATIVE SHOWCASE TESTIMONIALS */}
      <section className="py-16 bg-[#F6EDE5]/50 border-y border-[#E7D8CB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
              {t.sections.testimonialsTitle}
            </h2>
            <p className="text-xs uppercase tracking-widest text-[#A66C72] font-semibold">
              {t.sections.testimonialsNotice}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_TESTIMONIALS.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-[#E7D8CB] bg-[#FFFCF8] p-6 space-y-3 shadow-sm"
              >
                <span className="inline-block text-[10px] uppercase tracking-widest text-[#C5A46D] font-semibold">
                  {item.event}
                </span>
                <p className="text-sm text-[#352923]/90 italic leading-relaxed">
                  &ldquo;{language === "si" ? item.quoteSi : item.quoteEn}&rdquo;
                </p>
                <p className="text-xs font-semibold text-[#A66C72] pt-2">
                  — {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
            {t.sections.faqTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#76645B]">
            {t.sections.faqSubtitle}
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => {
            const open = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(open ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#352923]"
                >
                  <span>{language === "si" ? faq.question_si : faq.question_en}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A66C72] shrink-0 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-6 pb-5 text-sm text-[#76645B] leading-relaxed border-t border-[#E7D8CB]/60 pt-3">
                    {language === "si" ? faq.answer_si : faq.answer_en}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.25rem] border border-[#E7D8CB] bg-gradient-to-br from-[#F6EDE5] to-[#FFFCF8] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-lg">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
              {t.sections.contactTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#76645B] max-w-xl">
              {t.sections.contactSubtitle}
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm text-[#352923]">
              <a
                href={`mailto:${contactInfo?.email || "concierge@momentsandmagic.com"}`}
                className="inline-flex items-center gap-2 hover:text-[#A66C72] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#A66C72]" />
                {contactInfo?.email || "concierge@momentsandmagic.com"}
              </a>
              <a
                href={`https://wa.me/${(contactInfo?.whatsapp || "+94770000000").replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#A66C72] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#A66C72]" />
                {contactInfo?.whatsapp || "+94 77 000 0000"}
              </a>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A66C72]" />
                {contactInfo?.studio_hours || "Mon – Sat, 9 AM – 8 PM IST"}
              </span>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
            <Link
              href="/order"
              className="text-center rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] px-7 py-3.5 text-sm font-semibold text-[#FFFCF8] shadow-md hover:opacity-95"
            >
              {t.hero.createBtn}
            </Link>
            <Link
              href="/gallery"
              className="text-center rounded-full border border-[#C5A46D] bg-[#FFFCF8] px-7 py-3.5 text-sm font-semibold text-[#352923] hover:bg-[#F6EDE5]"
            >
              {t.hero.exploreBtn}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
