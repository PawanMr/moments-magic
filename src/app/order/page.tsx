import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import {
  getProfileById,
  getSiteSettings,
  listCategories,
  listPackages,
  listTemplates,
} from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { OrderFormClient } from "@/components/order/OrderFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Your Invitation Order",
  description:
    "Customize and order your bespoke animated digital invitation in English or Sinhala.",
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string; package?: string; category?: string }>;
}) {
  const params = await searchParams;
  const session = await getCurrentSession();
  if (!session) {
    const qs = new URLSearchParams();
    if (params.template) qs.set("template", params.template);
    if (params.package) qs.set("package", params.package);
    if (params.category) qs.set("category", params.category);
    const nextPath = qs.toString() ? `/order?${qs.toString()}` : "/order";
    redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }

  const [categories, templates, packages, settings, profile] = await Promise.all([
    listCategories(),
    listTemplates(),
    listPackages(),
    getSiteSettings(),
    getProfileById(session.userId),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="max-w-3xl space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-[#A66C72] font-semibold">
            Bespoke Studio Order
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold">
            Create Your Invitation Experience
          </h1>
          <p className="text-[#76645B]">
            Fill in your celebration details and upload photos. You will receive a unique order
            number immediately and can track your invitation status anytime.
          </p>
        </div>

        <OrderFormClient
          categories={categories}
          templates={templates}
          packages={packages}
          session={session}
          initialFullName={profile?.full_name || session.fullName}
          initialPhone={profile?.phone || ""}
          initialCountry={profile?.country || session.country}
          initialLanguage={profile?.preferred_language || session.preferredLanguage}
          initialTemplateSlug={params.template}
          initialPackageSlug={params.package}
          initialCategorySlug={params.category}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
