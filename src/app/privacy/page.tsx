import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Moments & Magic collects, protects, and uses customer order details, uploaded photos, and guest RSVP records.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const [session, settings] = await Promise.all([getCurrentSession(), getSiteSettings()]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <span className="text-xs uppercase tracking-[0.22em] text-[#A66C72] font-semibold">
          Legal &amp; Trust
        </span>
        <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">Privacy Policy</h1>
        <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5 text-sm text-[#76645B] leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="font-serif-luxury text-lg font-semibold text-[#352923]">
              1. Information We Collect
            </h2>
            <p>
              We collect only the details required to craft your digital invitation, process your
              order, and record guest RSVPs (names, email addresses, contact numbers, event
              details, and uploaded photography).
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-serif-luxury text-lg font-semibold text-[#352923]">
              2. Payment Security
            </h2>
            <p>
              Moments &amp; Magic never collects, processes, or stores raw credit card numbers or
              CVV codes. All online card transactions are handled by PCI-compliant gateways (Stripe
              and PayHere) and verified via server-side webhooks.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-serif-luxury text-lg font-semibold text-[#352923]">
              3. Guest RSVP Privacy
            </h2>
            <p>
              Guest RSVP submissions are stored securely and are never publicly listed or exposed to
              unauthorized visitors. Non-demo customer invitations are excluded from search-engine
              indexing.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
