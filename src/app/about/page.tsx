import Link from "next/link";
import type { Metadata } from "next";
import { Globe, Heart, ShieldCheck, Sparkles } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover Moments & Magic — a luxury bilingual digital invitation atelier crafting animated birthday, wedding, anniversary, and baby shower experiences worldwide.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [session, settings] = await Promise.all([getCurrentSession(), getSiteSettings()]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="text-xs uppercase tracking-[0.24em] text-[#A66C72] font-semibold">
            Our Atelier
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#352923]">
            Don&rsquo;t Just Send an Invitation. Send an Experience.
          </h1>
          <p className="text-base text-[#76645B] leading-relaxed">
            Moments &amp; Magic is a Colombo-based digital invitation studio serving families and
            couples across Sri Lanka, the United States, the United Kingdom, Canada, Australia, and
            worldwide. We blend editorial typography, wax-seal envelope reveals, ambient music,
            and effortless RSVP management into every celebration.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="luxury-card rounded-3xl p-6 space-y-3">
            <Sparkles className="w-6 h-6 text-[#C5A46D]" />
            <h2 className="font-serif-luxury text-xl font-semibold">Bespoke Craftsmanship</h2>
            <p className="text-sm text-[#76645B] leading-relaxed">
              Every invitation is tailored with your honoree names, photography, venue map,
              countdown, and curated music — never a generic static flyer.
            </p>
          </div>
          <div className="luxury-card rounded-3xl p-6 space-y-3">
            <Globe className="w-6 h-6 text-[#A66C72]" />
            <h2 className="font-serif-luxury text-xl font-semibold">Bilingual &amp; Global</h2>
            <p className="text-sm text-[#76645B] leading-relaxed">
              Full English and Sinhala (සිංහල) localization with LKR and USD pricing so guests
              near and far feel warmly welcomed.
            </p>
          </div>
          <div className="luxury-card rounded-3xl p-6 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#352923]" />
            <h2 className="font-serif-luxury text-xl font-semibold">Private &amp; Secure</h2>
            <p className="text-sm text-[#76645B] leading-relaxed">
              Your guest RSVPs, uploaded photos, and order details are protected with strict
              server-side access controls and encrypted delivery.
            </p>
          </div>
        </section>

        <section className="luxury-card rounded-3xl p-8 sm:p-10 text-center space-y-5">
          <Heart className="w-8 h-8 mx-auto text-[#A66C72]" />
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold">
            Ready to Create Your Celebration Experience?
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/gallery"
              className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-6 py-3 text-xs font-semibold hover:border-[#C5A46D]"
            >
              Explore Designs
            </Link>
            <Link
              href="/order"
              className="rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] px-6 py-3 text-xs font-semibold"
            >
              Start Your Order
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
