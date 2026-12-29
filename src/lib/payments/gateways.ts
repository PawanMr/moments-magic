import crypto from "crypto";
import Stripe from "stripe";
import type { Order } from "@/types/database";

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export async function createStripeCheckoutSession(
  order: Order,
  appUrl: string,
  orderToken?: string
): Promise<{ configured: boolean; checkoutUrl?: string; sessionId?: string; message?: string }> {
  const stripe = getStripeClient();
  if (!stripe) {
    return {
      configured: false,
      message:
        "Stripe secret key is not configured yet. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in .env.local to enable live/test Stripe Checkout.",
    };
  }

  const unitAmount = Math.round(
    order.currency === "USD" ? order.total_amount * 100 : order.total_amount * 100
  );

  const tokenQuery = orderToken ? `&token=${encodeURIComponent(orderToken)}` : "";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: order.customer_email,
    metadata: {
      order_id: order.id,
      order_number: order.order_number,
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: order.currency.toLowerCase(),
          unit_amount: unitAmount,
          product_data: {
            name: `Moments & Magic — ${order.event_type} Invitation`,
            description: `Order ${order.order_number} for ${order.event_person_name}`,
          },
        },
      },
    ],
    success_url: `${appUrl}/order/confirmation?order=${encodeURIComponent(
      order.order_number
    )}&id=${encodeURIComponent(order.id)}${tokenQuery}&gateway=stripe&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/order/confirmation?order=${encodeURIComponent(
      order.order_number
    )}&id=${encodeURIComponent(order.id)}${tokenQuery}&cancelled=1`,
  });

  return {
    configured: true,
    checkoutUrl: session.url || undefined,
    sessionId: session.id,
  };
}

export function buildPayHereCheckoutParams(order: Order, appUrl: string, orderToken?: string) {
  const merchantId = process.env.PAYHERE_MERCHANT_ID;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
  const isSandbox = process.env.PAYHERE_SANDBOX !== "false";

  if (!merchantId || !merchantSecret) {
    return {
      configured: false as const,
      message:
        "PayHere merchant credentials are not configured. Set PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET in .env.local.",
    };
  }

  const amountFormatted = Number(order.total_amount).toFixed(2);
  const secretHash = crypto
    .createHash("md5")
    .update(merchantSecret)
    .digest("hex")
    .toUpperCase();

  const hash = crypto
    .createHash("md5")
    .update(`${merchantId}${order.order_number}${amountFormatted}${order.currency}${secretHash}`)
    .digest("hex")
    .toUpperCase();

  const endpoint = isSandbox
    ? "https://sandbox.payhere.lk/pay/checkout"
    : "https://www.payhere.lk/pay/checkout";

  const nameParts = order.customer_name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Customer";
  const lastName = nameParts.slice(1).join(" ") || "Guest";

  const tokenQuery = orderToken ? `&token=${encodeURIComponent(orderToken)}` : "";
  return {
    configured: true as const,
    sandbox: isSandbox,
    endpoint,
    fields: {
      merchant_id: merchantId,
      return_url: `${appUrl}/order/confirmation?order=${encodeURIComponent(order.order_number)}&id=${encodeURIComponent(order.id)}${tokenQuery}&gateway=payhere`,
      cancel_url: `${appUrl}/order/confirmation?order=${encodeURIComponent(order.order_number)}&id=${encodeURIComponent(order.id)}${tokenQuery}&cancelled=1`,
      notify_url: `${appUrl}/api/payments/payhere/webhook`,
      order_id: order.order_number,
      items: `Moments & Magic Invitation (${order.order_number})`,
      currency: order.currency,
      amount: amountFormatted,
      first_name: firstName,
      last_name: lastName,
      email: order.customer_email,
      phone: order.contact_number,
      address: order.event_venue,
      city: "Colombo",
      country: order.country,
      hash,
    },
  };
}

export function verifyPayHereWebhookSignature(params: {
  merchant_id: string;
  order_id: string;
  payhere_amount: string;
  payhere_currency: string;
  status_code: string;
  md5sig: string;
}): boolean {
  const merchantId = process.env.PAYHERE_MERCHANT_ID;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
  if (!merchantSecret || !merchantId || params.merchant_id !== merchantId) return false;

  const secretHash = crypto
    .createHash("md5")
    .update(merchantSecret)
    .digest("hex")
    .toUpperCase();

  const localSig = crypto
    .createHash("md5")
    .update(
      `${params.merchant_id}${params.order_id}${params.payhere_amount}${params.payhere_currency}${params.status_code}${secretHash}`
    )
    .digest("hex")
    .toUpperCase();

  const localBuf = Buffer.from(localSig, "utf-8");
  const remoteBuf = Buffer.from((params.md5sig || "").toUpperCase(), "utf-8");
  if (localBuf.length !== remoteBuf.length) return false;
  return crypto.timingSafeEqual(localBuf, remoteBuf);
}
