"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { TemplateCard } from "@/components/catalog/TemplateCard";
import type { Category, Template } from "@/types/database";

interface GalleryBrowserProps {
  templates: Template[];
  categories: Category[];
  initialCategorySlug?: string;
}

export function GalleryBrowser({
  templates,
  categories,
  initialCategorySlug = "all",
}: GalleryBrowserProps) {
  const { language, t, formatPrice } = useI18n();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = templates.filter((tpl) => {
      const cat = categoryMap.get(tpl.category_id);
      const matchesCat =
        selectedCategory === "all" || cat?.slug === selectedCategory;
      const matchesQuery =
        !q ||
        tpl.name_en.toLowerCase().includes(q) ||
        tpl.name_si.toLowerCase().includes(q) ||
        tpl.description_en.toLowerCase().includes(q) ||
        tpl.animation_style.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price_usd - b.price_usd);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price_usd - a.price_usd);
    } else {
      list = [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    }
    return list;
  }, [templates, categoryMap, selectedCategory, search, sortBy]);

  return (
    <div className="space-y-8">
      {/* Search, Filter & Sort Controls */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between bg-[#F6EDE5]/65 border border-[#E7D8CB] rounded-3xl p-4 sm:p-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#76645B] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.actions.searchPlaceholder}
            className="w-full rounded-full border border-[#E7D8CB] bg-[#FFFCF8] pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#C5A46D]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "bg-[#352923] text-[#FFFCF8]"
                : "bg-[#FFFCF8] border border-[#E7D8CB] text-[#352923] hover:border-[#C5A46D]"
            }`}
          >
            {t.actions.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-[#A66C72] text-[#FFFCF8]"
                  : "bg-[#FFFCF8] border border-[#E7D8CB] text-[#352923] hover:border-[#C5A46D]"
              }`}
            >
              {language === "si" ? cat.name_si : cat.name_en}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-[#76645B]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort templates"
            className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="featured">Featured First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E7D8CB] bg-[#FFFCF8] p-12 text-center space-y-3">
          <p className="font-serif-luxury text-2xl text-[#352923]">No matching designs found</p>
          <p className="text-sm text-[#76645B]">
            Try clearing your search filter or exploring all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedCategory("all");
            }}
            className="rounded-full bg-[#352923] text-[#FFFCF8] px-5 py-2 text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              category={categoryMap.get(tpl.category_id)}
              onQuickPreview={setPreviewTemplate}
            />
          ))}
        </div>
      )}

      {/* Quick Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 bg-[#352923]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="max-w-xl w-full rounded-3xl bg-[#FFFCF8] border border-[#E7D8CB] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#F6EDE5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewTemplate.cover_image}
                alt={previewTemplate.name_en}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-[#FFFCF8]/90 text-[#352923]"
                aria-label="Close preview modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[#A66C72] font-semibold">
                    Animation: {previewTemplate.animation_style}
                  </span>
                  <h3 className="font-serif-luxury text-2xl font-semibold">
                    {language === "si" ? previewTemplate.name_si : previewTemplate.name_en}
                  </h3>
                </div>
                <span className="font-semibold text-[#A66C72]">
                  {formatPrice(previewTemplate.price_lkr, previewTemplate.price_usd)}
                </span>
              </div>
              <p className="text-sm text-[#76645B]">
                {language === "si"
                  ? previewTemplate.description_si
                  : previewTemplate.description_en}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/order?template=${encodeURIComponent(previewTemplate.slug)}`}
                  className="flex-1 text-center rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] px-5 py-2.5 text-sm font-semibold text-[#FFFCF8]"
                >
                  {t.actions.customize}
                </Link>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="rounded-full border border-[#E7D8CB] px-5 py-2.5 text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
