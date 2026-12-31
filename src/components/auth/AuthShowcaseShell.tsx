"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

interface AuthShowcaseShellProps {
  mode: "login" | "register";
  children: React.ReactNode;
}

export function AuthShowcaseShell({ mode, children }: AuthShowcaseShellProps) {
  const prefersReducedMotion = useReducedMotion();

  const heading =
    mode === "login"
      ? "Welcome Back"
      : "Begin Your Celebration";
  const subtitle =
    mode === "login"
      ? "Sign in to manage your invitations, guest lists, and live RSVPs."
      : "Create your account to design, customize, and share magical digital invitations.";

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FFF9F8] via-[#F8E8ED] to-[#FFF9F8] flex flex-col items-center justify-center px-4 py-8 sm:py-12">
      {/* Delicate Watercolor Orchid Corners */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/wedding/watercolor-orchid-corner.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed top-0 left-0 w-36 sm:w-56 opacity-75"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/wedding/watercolor-orchid-corner.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed top-0 right-0 w-36 sm:w-56 -scale-x-100 opacity-75"
      />

      {/* Brand Logo */}
      <Link href="/" className="relative z-10 mb-6 sm:mb-8 group inline-flex">
        <BrandLogo variant="horizontal" theme="light" />
      </Link>

      {/* Main Split Animated Card */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-[2.25rem] border border-[#F0DCE3] bg-[#FFFFFF] shadow-[0_30px_70px_-28px_rgba(141,49,85,0.25)] overflow-hidden"
      >
        {/* Cute Animated Character Welcome Panel */}
        <div className="md:col-span-5 relative bg-gradient-to-b from-[#FCECF1] via-[#FFF9F8] to-[#F6E1E8] px-6 pt-8 pb-6 md:p-8 flex flex-col items-center justify-center text-center overflow-hidden border-b md:border-b-0 md:border-r border-[#F0DCE3]">
          {/* Floating Hearts & Golden Sparkles */}
          {!prefersReducedMotion && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [-6, 8, -6] }}
                transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut" }}
                className="absolute top-6 left-6 text-[#C6537B]/65"
              >
                <Heart className="w-4 h-4 fill-current" />
              </motion.div>
              <motion.div
                animate={{ y: [0, -14, 0], scale: [0.9, 1.15, 0.9] }}
                transition={{ repeat: Infinity, duration: 3.8, delay: 0.5, ease: "easeInOut" }}
                className="absolute top-10 right-7 text-[#C6A15B]"
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
              <motion.div
                animate={{ y: [0, -10, 0], rotate: [5, -7, 5] }}
                transition={{ repeat: Infinity, duration: 4.6, delay: 1.0, ease: "easeInOut" }}
                className="absolute bottom-14 left-5 text-[#E8A0B5]"
              >
                <Heart className="w-5 h-5 fill-current" />
              </motion.div>
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ repeat: Infinity, duration: 4.0, delay: 0.8, ease: "easeInOut" }}
                className="absolute bottom-16 right-6 text-[#C6A15B]/80"
              >
                <Sparkles className="w-4 h-4" />
              </motion.div>
            </div>
          )}

          {/* Soft Glowing Backdrop Halo */}
          <div className="relative flex items-end justify-center pt-2 pb-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-40 h-40 md:w-48 md:h-48 rounded-full bg-[#FFFFFF]/80 border border-[#E8A0B5]/50 shadow-inner -top-1"
            />
            <div
              className={`relative z-10 origin-bottom ${
                prefersReducedMotion ? "" : "animate-meet-left"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/kandyan-groom-walk.png"
                alt="Cute animated Kandyan groom welcoming you"
                className="w-20 h-28 md:w-28 md:h-36 object-contain object-bottom drop-shadow-md select-none"
              />
            </div>
            <Heart
              className={`relative z-20 w-4 h-4 md:w-5 md:h-5 fill-current text-[#C6537B] mb-24 md:mb-32 -mx-2 ${
                prefersReducedMotion ? "" : "animate-pulse"
              }`}
              aria-hidden="true"
            />
            <div
              className={`relative z-10 origin-bottom ${
                prefersReducedMotion ? "" : "animate-meet-right"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wedding/kandyan-bride-walk.png"
                alt="Cute animated Kandyan bride welcoming you"
                className="w-20 h-28 md:w-28 md:h-36 object-contain object-bottom drop-shadow-md select-none"
              />
            </div>
          </div>

          <div className="relative z-10 space-y-2 max-w-[240px]">
            <h2 className="font-serif-luxury text-xl md:text-2xl font-semibold text-[#8D3155]">
              {heading}
            </h2>
            <p className="text-xs text-[#81727A] leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {/* Form Area */}
        <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
