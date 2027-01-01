import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession, verifyOrderAccessToken } from "@/lib/auth/session";
import { getOrderById, recordPayment } from "@/lib/db/repository";
import {
  buildPayHereCheckoutParams,
  createStripeCheckoutSession,
} from "@/lib/payments/gateways";
import { checkRateLimit, getClientIdentifier } from "@/lib/security/rate-limit";

const CheckoutSchema = z.object({
  orderId: z.string().min(1),
  gateway: z.enum(["stripe", "payhere", "manual"]),
  orderToken: z.string().optional(),
  referenceNote: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(`checkout:${getClientIdentifier(request)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many payment attempts." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment request." }, { status: 400 });
    }

    const order = await getOrderById(parsed.data.orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const session = await getCurrentSession();
    const isOwner = Boolean(
      session &&
        (session.role === "admin" ||
          order.profile_id === session.userId ||
          order.customer_email.toLowerCase() === session.email.toLowerCase())
    );
    const hasValidToken = verifyOrderAccessToken(parsed.data.orderToken, order.id);
    if (!isOwner && !hasValidToken) {
      return NextResponse.json(
        { error: "Please sign in or use your order confirmation link to initiate payment." },
        { status: 403 }
      );
    }

    if (order.payment_status === "verified") {
      return NextResponse.json(
        { error: "This order has already been paid and verified." },
        { status: 409 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const txRef =
      parsed.data.gateway === "manual" && parsed.data.referenceNote?.trim()
        ? `BANK-${parsed.data.referenceNote.trim().replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40)}`
        : `${parsed.data.gateway.toUpperCase()}-${order.order_number}-${crypto
            .randomBytes(3)
            .toString("hex")
            .toUpperCase()}`;

    await recordPayment({
      orderId: order.id,
      gateway: parsed.data.gateway,
      currency: order.currency,
      amount: order.total_amount,
      status: "pending",
      transactionReference: txRef,
      gatewayPayload: {
        initiatedAt: new Date().toISOString(),
        method: parsed.data.gateway === "manual" ? "bank_transfer" : parsed.data.gateway,
        customerReference: parsed.data.referenceNote?.trim() || null,
      },
    });

    if (parsed.data.gateway === "manual") {
      return NextResponse.json({
        configured: true,
        gateway: "manual",
        transactionReference: txRef,
        status: "pending_verification",
        message:
          "Bank transfer submitted for admin review. Once verified, your order status will update to Paid.",
      });
    }

    if (parsed.data.gateway === "stripe") {
      const stripeRes = await createStripeCheckoutSession(order, appUrl, parsed.data.orderToken);
      if (!stripeRes.configured) {
        return NextResponse.json({
          configured: false,
          gateway: "stripe",
          transactionReference: txRef,
          status: "awaiting_configuration",
          message: stripeRes.message,
        });
      }
      return NextResponse.json({
        configured: true,
        gateway: "stripe",
        transactionReference: txRef,
        checkoutUrl: stripeRes.checkoutUrl,
      });
    }

    const payhereRes = buildPayHereCheckoutParams(order, appUrl, parsed.data.orderToken);
    if (!payhereRes.configured) {
      return NextResponse.json({
        configured: false,
        gateway: "payhere",
        transactionReference: txRef,
        status: "awaiting_configuration",
        message: payhereRes.message,
      });
    }

    return NextResponse.json({
      configured: true,
      gateway: "payhere",
      sandbox: payhereRes.sandbox,
      endpoint: payhereRes.endpoint,
      fields: payhereRes.fields,
      transactionReference: txRef,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Payment initiation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
