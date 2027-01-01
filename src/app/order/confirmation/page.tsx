import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getCurrentSession, verifyOrderAccessToken } from "@/lib/auth/session";
import { getOrderById, getSiteSettings } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PaymentChooser } from "@/components/order/PaymentChooser";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; id?: string; token?: string; cancelled?: string }>;
}) {
  const params = await searchParams;
  const session = await getCurrentSession();
  if (!session) {
    const qs = new URLSearchParams();
    if (params.order) qs.set("order", params.order);
    if (params.id) qs.set("id", params.id);
    if (params.token) qs.set("token", params.token);
    const nextPath = qs.toString()
      ? `/order/confirmation?${qs.toString()}`
      : "/order/confirmation";
    redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }

  const settings = await getSiteSettings();

  const rawOrder = params.id ? await getOrderById(params.id) : null;
  const canViewOrder = Boolean(
    rawOrder &&
      (verifyOrderAccessToken(params.token, rawOrder.id) ||
        (session &&
          (session.role === "admin" ||
            rawOrder.profile_id === session.userId ||
            rawOrder.customer_email.toLowerCase() === session.email.toLowerCase())))
  );
  const order = canViewOrder ? rawOrder : null;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        session={session}
        announcement={
          settings.announcement_bar as { en?: string; si?: string; enabled?: boolean } | undefined
        }
      />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="luxury-card rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 mx-auto text-[#A66C72]" />
          <span className="inline-block text-xs uppercase tracking-[0.22em] text-[#C5A46D] font-semibold">
            Order Received
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold">
            Thank You for Choosing Moments &amp; Magic
          </h1>
          <p className="text-sm text-[#76645B]">
            Your order number is{" "}
            <strong className="text-[#352923] font-semibold">
              {params.order || order?.order_number || "Confirmed"}
            </strong>
            . Our studio team has been notified and will review your details shortly.
          </p>

          {params.cancelled === "1" && (
            <p className="text-xs text-[#A66C72]">
              Payment checkout was cancelled — you may retry payment below anytime.
            </p>
          )}
          {rawOrder && !canViewOrder && (
            <p className="text-xs text-[#A66C72]">
              Sign in with the email used for this order to view payment options securely.
            </p>
          )}
        </div>

        {order && order.payment_status !== "verified" && (
          <PaymentChooser
            orderId={order.id}
            orderNumber={order.order_number}
            orderToken={params.token}
            currency={order.currency}
            amount={order.total_amount}
            bankDetails={settings.bank_details as Record<string, string> | undefined}
          />
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-[#352923] text-[#FFFCF8] px-7 py-3 text-sm font-semibold"
          >
            Go to My Customer Dashboard
          </Link>
          <Link
            href="/gallery"
            className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-7 py-3 text-sm font-semibold"
          >
            Continue Browsing Designs
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
