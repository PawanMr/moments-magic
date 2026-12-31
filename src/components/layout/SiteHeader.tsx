"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
  LogOut,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { AuthSession } from "@/types/database";

interface SiteHeaderProps {
  session: AuthSession | null;
  announcement?: { en?: string; si?: string; enabled?: boolean };
}

export function SiteHeader({ session, announcement }: SiteHeaderProps) {
  const { language, setLanguage, currency, setCurrency, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/categories", label: t.nav.categories },
    { href: "/i/emma-25th-birthday", label: t.nav.demoInvitation },
    { href: "/order", label: t.nav.order },
  ];

  const announcementText =
    language === "si"
      ? announcement?.si || "ලොව පුරා ඉංග්‍රීසි සහ සිංහල සජීවී ඩිජිටල් ආරාධනා පැය 24–48 කින් ඔබේ අතට"
      : announcement?.en || "Bespoke Bilingual English & Sinhala Interactive Invitations — Delivered Worldwide";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7D8CB]/80 bg-[#FFFCF8]/90 backdrop-blur-xl">
      {announcement?.enabled !== false && (
        <div className="bg-[#352923] text-[#F6EDE5] text-[11px] sm:text-xs py-1.5 px-4 text-center tracking-wide">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#C5A46D] shrink-0" />
            <span>{announcementText}</span>
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C5A46D] via-[#B98574] to-[#A66C72] flex items-center justify-center text-[#FFFCF8] font-serif-luxury italic text-lg shadow-sm ring-2 ring-[#F6EDE5] group-hover:scale-105 transition-transform">
            M
          </div>
          <div className="leading-tight">
            <span className="block font-serif-luxury text-lg sm:text-xl font-semibold tracking-tight text-[#352923]">
              Moments &amp; Magic
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.22em] text-[#A66C72]">
              Digital Invitation Atelier
            </span>
          </div>
        </Link>

        <nav
          className="hidden lg:flex items-center gap-1 rounded-full border border-[#E7D8CB]/85 bg-[#F6EDE5]/55 p-1 backdrop-blur-sm"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  active
                    ? "bg-[#FFFCF8] text-[#352923] shadow-sm border border-[#E7D8CB]/70"
                    : "text-[#352923]/75 hover:text-[#352923] hover:bg-[#FFFCF8]/50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          {/* Currency Switcher */}
          <div className="inline-flex rounded-full border border-[#E7D8CB] bg-[#F6EDE5]/60 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setCurrency("LKR")}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                currency === "LKR"
                  ? "bg-[#352923] text-[#FFFCF8]"
                  : "text-[#352923]/75 hover:text-[#352923]"
              }`}
              aria-label="Select LKR currency"
            >
              LKR
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                currency === "USD"
                  ? "bg-[#352923] text-[#FFFCF8]"
                  : "text-[#352923]/75 hover:text-[#352923]"
              }`}
              aria-label="Select USD currency"
            >
              USD
            </button>
          </div>

          {/* Language Switcher */}
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "si" : "en")}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 text-xs font-medium text-[#352923] hover:border-[#C5A46D] transition-colors"
            aria-label="Switch language between English and Sinhala"
          >
            <Globe className="w-3.5 h-3.5 text-[#A66C72]" />
            <span>{language === "en" ? "සිංහල" : "English"}</span>
          </button>

          {session ? (
            <div className="flex items-center gap-2">
              {session.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#352923] px-3.5 py-1.5 text-xs font-medium text-[#FFFCF8] hover:bg-[#4b3b32] transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>{t.nav.admin}</span>
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C68F91] bg-[#F6EDE5] px-3.5 py-1.5 text-xs font-medium text-[#352923] hover:bg-[#eddcd0] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#A66C72]" />
                <span>{t.nav.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={t.nav.logout}
                className="p-2 rounded-full border border-[#E7D8CB] text-[#352923]/70 hover:text-[#A66C72] hover:border-[#C68F91] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#352923] hover:text-[#A66C72] transition-colors"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/order"
                className="px-4 py-2 rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] text-xs font-semibold shadow-sm hover:opacity-95 transition-opacity"
              >
                {t.nav.order}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile & Tablet menu button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "si" : "en")}
            className="px-2.5 py-1.5 rounded-full border border-[#E7D8CB] text-xs font-medium"
          >
            {language === "en" ? "සිං" : "EN"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg border border-[#E7D8CB] text-[#352923]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7D8CB] bg-[#FFFCF8] px-4 py-5 space-y-4">
          <div className="flex flex-col space-y-2.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl text-sm font-medium text-[#352923] hover:bg-[#F6EDE5]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[#E7D8CB]">
            <button
              type="button"
              onClick={() => setCurrency("LKR")}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border ${
                currency === "LKR"
                  ? "bg-[#352923] text-[#FFFCF8] border-[#352923]"
                  : "border-[#E7D8CB]"
              }`}
            >
              LKR
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border ${
                currency === "USD"
                  ? "bg-[#352923] text-[#FFFCF8] border-[#352923]"
                  : "border-[#E7D8CB]"
              }`}
            >
              USD
            </button>
          </div>

          <div className="pt-2 border-t border-[#E7D8CB] flex flex-col gap-2">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-full bg-[#F6EDE5] border border-[#C68F91] text-sm font-medium"
                >
                  {t.nav.dashboard}
                </Link>
                {session.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-full bg-[#352923] text-[#FFFCF8] text-sm font-medium"
                  >
                    {t.nav.admin}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-full border border-[#E7D8CB] text-sm text-[#A66C72]"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-full border border-[#E7D8CB] text-sm font-medium"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-full bg-[#A66C72] text-[#FFFCF8] text-sm font-medium"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
