"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="bg-[#352923] text-[#F6EDE5] border-t border-[#4B3B32]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4 min-w-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#C5A46D] to-[#A66C72] flex items-center justify-center font-serif-luxury italic text-base text-[#FFFCF8]">
              M
            </div>
            <span className="font-serif-luxury text-xl font-semibold">
              Moments &amp; Magic
            </span>
          </div>
          <p className="text-sm text-[#F6EDE5]/80 italic font-serif-luxury">
            &ldquo;{t.brand.tagline}&rdquo;
          </p>
          <p className="text-xs text-[#F6EDE5]/65 leading-relaxed">
            {t.footer.markets}
          </p>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#C5A46D] font-semibold mb-4">
            {t.nav.categories}
          </h3>
          <ul className="space-y-2 text-sm text-[#F6EDE5]/80">
            <li><Link href="/categories/birthday" className="hover:text-[#C5A46D] transition-colors">Birthday Invitations</Link></li>
            <li><Link href="/categories/wedding" className="hover:text-[#C5A46D] transition-colors">Wedding Suites</Link></li>
            <li><Link href="/categories/anniversary" className="hover:text-[#C5A46D] transition-colors">Anniversary Cards</Link></li>
            <li><Link href="/categories/baby-shower" className="hover:text-[#C5A46D] transition-colors">Baby Shower</Link></li>
            <li><Link href="/categories/engagement" className="hover:text-[#C5A46D] transition-colors">Engagement</Link></li>
            <li><Link href="/categories/graduation" className="hover:text-[#C5A46D] transition-colors">Graduation</Link></li>
            <li><Link href="/categories/greeting-cards" className="hover:text-[#C5A46D] transition-colors">Greeting Cards</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#C5A46D] font-semibold mb-4">
            Experiences
          </h3>
          <ul className="space-y-2 text-sm text-[#F6EDE5]/80">
            <li><Link href="/gallery" className="hover:text-[#C5A46D] transition-colors">{t.nav.gallery}</Link></li>
            <li><Link href="/i/emma-25th-birthday" className="hover:text-[#C5A46D] transition-colors">Birthday Demo (/i/emma-25th-birthday)</Link></li>
            <li><Link href="/i/kavinda-and-nethmi-wedding" className="hover:text-[#C5A46D] transition-colors">Wedding Demo</Link></li>
            <li><Link href="/order" className="hover:text-[#C5A46D] transition-colors">{t.nav.order}</Link></li>
            <li><Link href="/dashboard" className="hover:text-[#C5A46D] transition-colors">{t.nav.dashboard}</Link></li>
            <li><Link href="/about" className="hover:text-[#C5A46D] transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-[#C5A46D] transition-colors">Contact Us</Link></li>
            <li><Link href="/privacy" className="hover:text-[#C5A46D] transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-[#C5A46D] transition-colors">Terms &amp; Conditions</Link></li>
            <li><Link href="/admin" className="hover:text-[#C5A46D] transition-colors">{t.nav.admin}</Link></li>
          </ul>
        </div>

        <div className="space-y-3 min-w-0">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#C5A46D] font-semibold mb-4">
            Concierge Studio
          </h3>
          <div className="flex items-start gap-2 text-sm text-[#F6EDE5]/80">
            <Mail className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
            <a href="mailto:concierge@momentsandmagic.com" className="break-all hover:text-[#C5A46D] transition-colors">
              concierge@momentsandmagic.com
            </a>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#F6EDE5]/80">
            <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" />
            <a href="tel:+94770000000" className="hover:text-[#C5A46D] transition-colors">
              +94 77 000 0000 (WhatsApp)
            </a>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#F6EDE5]/80">
            <MapPin className="w-4 h-4 text-[#C5A46D]" />
            <span>Colombo, Sri Lanka • Serving Worldwide</span>
          </div>
          <div className="pt-2 inline-flex items-center gap-1.5 text-xs text-[#C5A46D]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>English &amp; සිංහල • LKR &amp; USD</span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#4B3B32] py-5 px-4 text-center text-xs text-[#F6EDE5]/60">
        © {new Date().getFullYear()} {t.footer.rights}
      </div>
    </footer>
  );
}
