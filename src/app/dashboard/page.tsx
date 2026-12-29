import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { getProfileById, getSiteSettings, listOrdersForCustomer } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CustomerDashboardClient } from "@/components/dashboard/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login");
  }

  const [
    { orders, invitations, revisions, payments, uploads, templates, packages, notifications },
    settings,
    profile,
  ] = await Promise.all([
    listOrdersForCustomer(session.userId, session.email),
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <div className="space-y-1">
          <span className="text-xs uppercase tracking-[0.22em] text-[#A66C72] font-semibold">
            Customer Portal
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
            Welcome, {profile?.full_name || session.fullName}
          </h1>
        </div>

        <CustomerDashboardClient
          session={session}
          initialPhone={profile?.phone || ""}
          initialFullName={profile?.full_name || session.fullName}
          initialCountry={profile?.country || session.country}
          initialLanguage={profile?.preferred_language || session.preferredLanguage}
          orders={orders}
          invitations={invitations}
          revisions={revisions}
          payments={payments}
          uploads={uploads}
          templates={templates}
          packages={packages}
          dbNotifications={notifications}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
