import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms of service, delivery timelines, revisions, and usage guidelines for Moments & Magic digital invitations.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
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
        <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
          Terms &amp; Conditions
        </h1>
        <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5 text-sm text-[#76645B] leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="font-serif-luxury text-lg font-semibold text-[#352923]">
              1. Digital Invitation Orders &amp; Delivery
            </h2>
            <p>
              Orders are reviewed by our studio and delivered as unique interactive URLs after
              design completion and payment verification. Customers receive dashboard access to
              preview, copy, and share their published link.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-serif-luxury text-lg font-semibold text-[#352923]">
              2. Revisions
            </h2>
            <p>
              Customers may request wording, timing, or detail revisions from their Customer
              Dashboard according to their selected service package.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-serif-luxury text-lg font-semibold text-[#352923]">
              3. Customer Content
            </h2>
            <p>
              Customers retain ownership of the photographs and text they provide and warrant that
              they have the right to share them for their event invitation.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
