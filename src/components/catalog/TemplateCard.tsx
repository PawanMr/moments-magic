"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Sparkles, Wand2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { AnimatedCharacter } from "@/components/invitation/AnimatedCharacter";
import { getLuxuryCategoryCover } from "@/lib/media/category-covers";
import type { Category, Template } from "@/types/database";

const DEMO_SLUG_BY_TYPE: Record<string, string> = {
  birthday: "emma-25th-birthday",
  wedding: "kavinda-and-nethmi-wedding",
  anniversary: "rohan-and-amaya-anniversary",
  "baby-shower": "baby-arav-shower",
  graduation: "nadia-graduation-2026",
  engagement: "kavinda-and-nethmi-wedding",
  "greeting-card": "warm-wishes-greeting-card",
};

interface TemplateCardProps {
  template: Template;
  category?: Category;
  onQuickPreview?: (template: Template) => void;
}

export function TemplateCard({
  template,
  category,
  onQuickPreview,
}: TemplateCardProps) {
  const { language, t } = useI18n();
  const [imgError, setImgError] = useState(false);

  const name = language === "si" ? template.name_si : template.name_en;
  const description =
    language === "si" ? template.description_si : template.description_en;
  const categoryName = category
    ? language === "si"
      ? category.name_si
      : category.name_en
    : template.template_type;

  const demoSlug = DEMO_SLUG_BY_TYPE[template.template_type] || "emma-25th-birthday";

  return (
    <article className="group luxury-card rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] bg-[#F6EDE5] overflow-hidden">
        {!imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getLuxuryCategoryCover(template.template_type, template.cover_image)}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F6EDE5] to-[#EAD8CC] text-[#A66C72] font-serif-luxury italic text-xl">
            Moments &amp; Magic
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#FFFCF8]/94 backdrop-blur-sm border border-[#E7D8CB] px-3 py-1 text-[11px] font-medium text-[#352923] shadow-sm">
            {categoryName}
          </span>
          {template.is_featured && (
            <span className="rounded-full bg-[#C5A46D] text-[#FFFCF8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider shadow-sm">
              Featured
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#352923]/85 text-[#FFFCF8] px-2.5 py-1 text-[10px] uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-[#C5A46D]" />
            {template.animation_style}
          </span>
        </div>

        <div className="absolute bottom-3 left-3 rounded-2xl bg-[#FFFCF8]/92 backdrop-blur-sm border border-[#E7D8CB] p-1 shadow-sm transition-transform duration-300 group-hover:scale-110">
          <AnimatedCharacter
            type={template.template_type}
            size="sm"
            primaryColor={template.default_palette?.primary}
            accentColor={template.default_palette?.accent}
          />
        </div>

        {onQuickPreview && (
          <button
            type="button"
            onClick={() => onQuickPreview(template)}
            className="absolute bottom-3 right-3 rounded-full bg-[#FFFCF8]/95 border border-[#E7D8CB] px-3 py-1.5 text-xs font-medium text-[#352923] opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 shadow-sm"
          >
            <Eye className="w-3.5 h-3.5 text-[#A66C72]" />
            <span>Preview</span>
          </button>
        )}
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4 bg-[#FFFFFF]">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-luxury text-xl font-semibold text-[#C6537B]">
              {name}
            </h3>
            <span className="rounded-full bg-[#F8E8ED] border border-[#E8A0B5]/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8D3155] shrink-0 mt-0.5 whitespace-nowrap">
              {language === "si" ? "පැකේජයට ඇතුළත්" : "In Any Package"}
            </span>
          </div>
          <p className="text-sm text-[#81727A] line-clamp-2">{description}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <Link
            href={`/i/${demoSlug}`}
            className="mm-btn-gold-outline text-center rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>{t.actions.viewDemo}</span>
          </Link>
          <Link
            href={`/order?template=${encodeURIComponent(template.slug)}&category=${encodeURIComponent(template.template_type)}`}
            className="mm-btn-navy text-center rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{t.actions.customize}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
