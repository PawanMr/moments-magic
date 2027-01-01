import Link from "next/link";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the Moments & Magic concierge studio in Colombo for bespoke digital invitations, custom inquiries, and order support.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [session, settings] = await Promise.all([getCurrentSession(), getSiteSettings()]);
  const contact = (settings.contact || {}) as Record<string, string>;
  const email = contact.email || "conciergemomentsandmagic@gmail.com";
  const whatsapp = contact.whatsapp || "+94 71 484 1616";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-[0.24em] text-[#A66C72] font-semibold">
            Concierge Studio
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold">
            We&rsquo;d Love to Hear From You
          </h1>
          <p className="text-sm sm:text-base text-[#76645B]">
            Questions about custom bilingual suites, rush delivery, or international orders? Reach
            our studio directly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="luxury-card rounded-3xl p-7 space-y-4">
            <Mail className="w-6 h-6 text-[#A66C72]" />
            <h2 className="font-serif-luxury text-2xl font-semibold">Email Concierge</h2>
            <p className="text-sm text-[#76645B]">
              Ideal for custom design briefs, corporate events, and international inquiries.
            </p>
            <a
              href={`mailto:${email}`}
              className="inline-block text-sm font-semibold text-[#A66C72] underline break-all"
            >
              {email}
            </a>
          </div>

          <div className="luxury-card rounded-3xl p-7 space-y-4">
            <Phone className="w-6 h-6 text-[#C5A46D]" />
            <h2 className="font-serif-luxury text-2xl font-semibold">WhatsApp &amp; Phone</h2>
            <p className="text-sm text-[#76645B]">
              Quick assistance for Sri Lanka and overseas clients during studio hours.
            </p>
            <p className="text-sm font-semibold text-[#352923]">{whatsapp}</p>
          </div>

          <div className="luxury-card rounded-3xl p-7 space-y-3">
            <MapPin className="w-6 h-6 text-[#A66C72]" />
            <h2 className="font-serif-luxury text-xl font-semibold">Studio Location</h2>
            <p className="text-sm text-[#76645B]">
              Colombo, Sri Lanka — Serving Sri Lanka, USA, UK, Canada, Australia &amp; worldwide.
            </p>
          </div>

          <div className="luxury-card rounded-3xl p-7 space-y-3">
            <Clock className="w-6 h-6 text-[#C5A46D]" />
            <h2 className="font-serif-luxury text-xl font-semibold">Turnaround &amp; Hours</h2>
            <p className="text-sm text-[#76645B]">
              Monday – Saturday, 9:00 AM – 7:00 PM IST. Standard delivery within 24–48 hours.
            </p>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/order"
            className="inline-block rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] text-[#FFFCF8] px-8 py-3 text-sm font-semibold"
          >
            Place a Custom Invitation Order
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
