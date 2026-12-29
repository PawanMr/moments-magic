"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import type { Language } from "@/types/database";

interface PhotoGalleryProps {
  photos: string[];
  eyebrow: string;
  heading: string;
  altPrefix: string;
  openAriaPrefix?: string;
  viewerAriaLabel?: string;
  primaryColor: string;
  borderColor?: string;
  cardBgColor?: string;
  lang?: Language;
}

export function PhotoGallery({
  photos,
  eyebrow,
  heading,
  altPrefix,
  openAriaPrefix = "Open gallery photo",
  viewerAriaLabel = "Photo gallery viewer",
  primaryColor,
  borderColor = "#E7D8CB",
  cardBgColor = "#F6EDE5",
}: PhotoGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight" && photos.length > 1) {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === "ArrowLeft" && photos.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, photos.length]);

  if (!photos.length) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || photos.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % photos.length));
    } else {
      setLightboxIdx((prev) =>
        prev === null ? null : (prev - 1 + photos.length) % photos.length
      );
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <span
            className="text-[11px] uppercase tracking-[0.26em] font-semibold"
            style={{ color: primaryColor }}
          >
            {eyebrow}
          </span>
          <h2 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#352923]">
            {heading}
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 ${
            photos.length === 1
              ? "sm:grid-cols-1 max-w-2xl mx-auto"
              : photos.length === 2
                ? "sm:grid-cols-2"
                : "sm:grid-cols-3"
          }`}
        >
          {photos.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={`${openAriaPrefix} ${idx + 1}`}
              style={{ borderColor, backgroundColor: cardBgColor }}
              className="touch-manipulation group relative overflow-hidden rounded-3xl border shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5 aspect-[4/3]"
            >
              {!failedImages[idx] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={src}
                  alt={`${altPrefix} ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div
                  className="w-full h-full flex flex-col items-center justify-center p-6"
                  style={{ color: primaryColor }}
                >
                  <Heart className="w-6 h-6 mb-2" />
                  <span className="font-serif-luxury italic text-sm">Moments &amp; Magic</span>
                </div>
              )}
              <span className="absolute bottom-3 right-3 rounded-full bg-[#352923]/75 text-[#FFFCF8] px-2.5 py-1 text-[10px] font-semibold tracking-wider opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                {idx + 1} / {photos.length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-[#352923]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label={viewerAriaLabel}
        >
          <div
            className="relative max-w-3xl w-full rounded-3xl overflow-hidden bg-[#FFFCF8] p-2 sm:p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="touch-manipulation absolute top-4 right-4 z-10 p-2.5 rounded-full bg-[#FFFCF8]/95 text-[#352923] shadow"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                  }
                  className="touch-manipulation absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-[#FFFCF8]/95 text-[#352923] shadow"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  className="touch-manipulation absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-[#FFFCF8]/95 text-[#352923] shadow"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[lightboxIdx]}
              alt={`${altPrefix} ${lightboxIdx + 1}`}
              style={{ backgroundColor: cardBgColor }}
              className="w-full max-h-[78vh] object-contain rounded-2xl"
            />
            <p className="text-center text-xs text-[#76645B] py-2 font-medium">
              {lightboxIdx + 1} / {photos.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
