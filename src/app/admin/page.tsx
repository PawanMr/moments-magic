import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { getCurrentSession } from "@/lib/auth/session";
import {
  getProfileById,
  getSiteSettings,
  getSystemStatus,
  listAllAdminData,
  listCategories,
  listFaqs,
  listPackages,
  listTemplates,
} from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio Console",
};

export default async function AdminPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login");
  }

  const settings = await getSiteSettings();

  if (session.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader session={session} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full luxury-card rounded-3xl p-8 text-center space-y-4">
            <ShieldAlert className="w-12 h-12 mx-auto text-[#A66C72]" />
            <h1 className="font-serif-luxury text-2xl font-semibold">
              Administrator Access Required
            </h1>
            <p className="text-sm text-[#76645B]">
              This area is restricted to authorized Moments &amp; Magic studio administrators.
            </p>
            <Link
              href="/dashboard"
              className="inline-block rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-2.5 text-xs font-semibold"
            >
              Return to Customer Dashboard
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const [systemStatus, categories, templates, packages, faqs, adminData, profile] =
    await Promise.all([
      getSystemStatus(),
      listCategories(true),
      listTemplates({ includeInactive: true }),
      listPackages(true),
      listFaqs(true),
      listAllAdminData(),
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="space-y-1">
          <span className="text-xs uppercase tracking-[0.22em] text-[#A66C72] font-semibold">
            Moments &amp; Magic Studio Control
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
            Administrator Dashboard
          </h1>
        </div>

        <AdminDashboardClient
          session={session}
          adminPhone={profile?.phone || ""}
          systemStatus={systemStatus}
          categories={categories}
          templates={templates}
          packages={packages}
          faqs={faqs}
          settings={settings}
          orders={adminData.orders}
          customers={adminData.customers}
          uploads={adminData.uploads}
          invitations={adminData.invitations}
          rsvps={adminData.rsvps}
          payments={adminData.payments}
          revisions={adminData.revisions}
          notifications={adminData.notifications}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
