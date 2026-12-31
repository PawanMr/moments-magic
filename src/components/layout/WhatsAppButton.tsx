"use client";

import React from "react";
import { usePathname } from "next/navigation";

const WHATSAPP_NUMBER = "94714841616";
const WHATSAPP_MESSAGE =
  "Hi Moments & Magic! I'd like to inquire about a digital invitation.";

export function WhatsAppButton() {
  const pathname = usePathname();

  // Keep public guest invitation cards and admin dashboard clean
  if (pathname?.startsWith("/i/") || pathname?.startsWith("/admin")) {
    return null;
  }

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    WHATSAPP_MESSAGE
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (WhatsApp only)"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 inline-flex items-center gap-3 rounded-full bg-[#FFFFFF] border border-[#EFE9EB] pl-2 pr-5 py-2 shadow-[0_14px_34px_-10px_rgba(23,25,35,0.22)] hover:shadow-[0_18px_40px_-10px_rgba(37,211,102,0.35)] hover:-translate-y-0.5 transition-all duration-200 group"
    >
      <span className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
        <svg
          viewBox="0 0 32 32"
          className="w-6 h-6 fill-[#FFFFFF]"
          aria-hidden="true"
        >
          <path d="M16.01 3C8.84 3 3 8.84 3 16c0 2.3.6 4.54 1.74 6.51L3 29l6.68-1.75A12.94 12.94 0 0 0 16.01 29C23.18 29 29 23.16 29 16S23.18 3 16.01 3zm0 23.62c-2.06 0-4.08-.55-5.84-1.6l-.42-.25-3.96 1.04 1.06-3.86-.27-.4A10.56 10.56 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62 5.85 0 10.61 4.76 10.61 10.62 0 5.86-4.76 10.62-10.61 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.34-.5-2.56-1.58-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.74.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37z" />
        </svg>
      </span>
      <span className="leading-tight text-left">
        <span className="block text-sm font-bold text-[#171923]">Chat with us</span>
        <span className="block text-xs text-[#6B7280]">on WhatsApp</span>
      </span>
    </a>
  );
}
