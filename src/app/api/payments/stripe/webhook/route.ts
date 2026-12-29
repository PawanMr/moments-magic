import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/payments/gateways";
import { getOrderById, recordPayment } from "@/lib/db/repository";
import { dispatchNotification } from "@/lib/notifications/service";

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook secrets are not configured." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  try {
    const rawBody = await request.text();
    const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const orderId = session.metadata?.order_id;
      if (orderId) {
        const order = await getOrderById(orderId);
        if (!order) {
          return NextResponse.json({ error: "Order not found." }, { status: 404 });
        }

        // Prevent duplicate processing if already verified
        if (order.payment_status === "verified") {
          return NextResponse.json({ received: true, duplicate: true });
        }

        const paidAmount = (session.amount_total || 0) / 100;
        const paidCurrency = (session.currency || "usd").toUpperCase() === "LKR" ? "LKR" : "USD";
        const amountMatches = Math.abs(paidAmount - Number(order.total_amount)) < 0.02;
        const currencyMatches = paidCurrency === order.currency;
        const status =
          session.payment_status === "paid" && amountMatches && currencyMatches
            ? "verified"
            : "pending";

        await recordPayment({
          orderId,
          gateway: "stripe",
          currency: paidCurrency,
          amount: paidAmount,
          status,
          transactionReference: session.id,
          gatewayPayload: {
            eventId: event.id,
            paymentStatus: session.payment_status,
            amountMatches,
            currencyMatches,
          },
        });

        if (status === "verified") {
          await Promise.all([
            dispatchNotification({
              recipientRole: "admin",
              type: "payment_verified",
              dedupeKey: `stripe-verified-${session.id}`,
              titleEn: `Stripe Payment Verified (${order.order_number})`,
              titleSi: `Stripe ගෙවීම තහවුරු විය (${order.order_number})`,
              bodyEn: `${order.customer_name} paid ${paidCurrency} ${paidAmount.toLocaleString("en-US")}.`,
              bodySi: `${order.customer_name} විසින් ${paidCurrency} ${paidAmount.toLocaleString("en-US")} ගෙවන ලදී.`,
            }),
            dispatchNotification({
              recipientRole: "customer",
              recipientId: order.profile_id,
              recipientEmail: order.customer_email,
              recipientName: order.customer_name,
              language: order.preferred_language,
              type: "payment_confirmed",
              dedupeKey: `cust-pay-ok-${session.id}`,
              titleEn: `Payment Verified (${order.order_number})`,
              titleSi: `ගෙවීම තහවුරු විය (${order.order_number})`,
              bodyEn: `Your payment of ${paidCurrency} ${paidAmount.toLocaleString("en-US")} has been verified.`,
              bodySi: `ඔබගේ ${paidCurrency} ${paidAmount.toLocaleString("en-US")} ගෙවීම තහවුරු කරන ලදී.`,
              emailEvent: {
                eventType: "payment_confirmed",
                orderNumber: order.order_number,
                eventTitle: order.event_person_name,
                statusLabel: "Verified",
                amountLabel: `${paidCurrency} ${paidAmount.toLocaleString("en-US")}`,
                transactionReference: session.id,
                actionUrl: `${appUrl}/dashboard`,
              },
            }),
          ]);
        }
      }
    } else if (
      event.type === "checkout.session.expired" ||
      event.type === "payment_intent.payment_failed"
    ) {
      const obj = event.data.object as {
        id: string;
        metadata?: { order_id?: string };
      };
      const orderId = obj.metadata?.order_id;
      if (orderId) {
        const order = await getOrderById(orderId);
        if (order && order.payment_status !== "verified") {
          await recordPayment({
            orderId: order.id,
            gateway: "stripe",
            currency: order.currency,
            amount: order.total_amount,
            status: "failed",
            transactionReference: obj.id,
            gatewayPayload: { eventId: event.id, eventType: event.type },
          });

          await Promise.all([
            dispatchNotification({
              recipientRole: "admin",
              type: "payment_failed",
              dedupeKey: `stripe-fail-${obj.id}`,
              titleEn: `Stripe Payment Failed (${order.order_number})`,
              titleSi: `Stripe ගෙවීම අසාර්ථක විය (${order.order_number})`,
              bodyEn: `Payment attempt ${obj.id} failed or expired.`,
              bodySi: `ගෙවීම අසාර්ථක විය (${obj.id}).`,
            }),
            dispatchNotification({
              recipientRole: "customer",
              recipientId: order.profile_id,
              recipientEmail: order.customer_email,
              recipientName: order.customer_name,
              language: order.preferred_language,
              type: "payment_failed",
              dedupeKey: `cust-pay-fail-${obj.id}`,
              titleEn: `Payment Failed (${order.order_number})`,
              titleSi: `ගෙවීම අසාර්ථක විය (${order.order_number})`,
              bodyEn: `Your payment attempt could not be completed. Please retry from your order page.`,
              bodySi: `ඔබගේ ගෙවීම සම්පූර්ණ කිරීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.`,
              emailEvent: {
                eventType: "payment_failed",
                orderNumber: order.order_number,
                statusLabel: "Failed",
                transactionReference: obj.id,
                actionUrl: `${appUrl}/order/confirmation?order=${encodeURIComponent(order.order_number)}&id=${encodeURIComponent(order.id)}`,
              },
            }),
          ]);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Webhook signature verification failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
