import { NextResponse } from "next/server";
import { verifyPayHereWebhookSignature } from "@/lib/payments/gateways";
import { listAllAdminData, recordPayment } from "@/lib/db/repository";
import { dispatchNotification } from "@/lib/notifications/service";

export async function POST(request: Request) {
  if (!process.env.PAYHERE_MERCHANT_ID || !process.env.PAYHERE_MERCHANT_SECRET) {
    return NextResponse.json(
      { error: "PayHere merchant credentials are not configured." },
      { status: 503 }
    );
  }

  try {
    const form = await request.formData();
    const merchant_id = String(form.get("merchant_id") || "");
    const order_id = String(form.get("order_id") || "");
    const payment_id = String(form.get("payment_id") || "");
    const payhere_amount = String(form.get("payhere_amount") || "0");
    const payhere_currency = String(form.get("payhere_currency") || "LKR");
    const status_code = String(form.get("status_code") || "");
    const md5sig = String(form.get("md5sig") || "");

    const valid = verifyPayHereWebhookSignature({
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid PayHere md5sig" }, { status: 400 });
    }

    const adminData = await listAllAdminData();
    const order = adminData.orders.find(
      (o) => o.order_number === order_id || o.id === order_id
    );
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const txRef = payment_id || `PH-${order.order_number}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Prevent duplicate processing if already verified
    if (order.payment_status === "verified" && status_code === "2") {
      return NextResponse.json({ received: true, duplicate: true });
    }

    // PayHere status_code "2" indicates successful payment; also verify amount & currency
    const paidAmount = Number(payhere_amount);
    const paidCurrency = payhere_currency === "USD" ? "USD" : "LKR";
    const amountMatches = Math.abs(paidAmount - Number(order.total_amount)) < 0.02;
    const currencyMatches = paidCurrency === order.currency;

    const status =
      status_code === "2" && amountMatches && currencyMatches
        ? "verified"
        : status_code === "0" || (status_code === "2" && (!amountMatches || !currencyMatches))
          ? "pending"
          : "failed";

    await recordPayment({
      orderId: order.id,
      gateway: "payhere",
      currency: paidCurrency,
      amount: paidAmount,
      status,
      transactionReference: txRef,
      gatewayPayload: { status_code, payment_id, amountMatches, currencyMatches },
    });

    if (status === "verified") {
      await Promise.all([
        dispatchNotification({
          recipientRole: "admin",
          type: "payment_verified",
          dedupeKey: `ph-verified-${txRef}`,
          titleEn: `PayHere Payment Verified (${order.order_number})`,
          titleSi: `PayHere ගෙවීම තහවුරු විය (${order.order_number})`,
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
          dedupeKey: `cust-ph-ok-${txRef}`,
          titleEn: `Payment Verified (${order.order_number})`,
          titleSi: `ගෙවීම තහවුරු විය (${order.order_number})`,
          bodyEn: `Your PayHere payment of ${paidCurrency} ${paidAmount.toLocaleString("en-US")} has been verified.`,
          bodySi: `ඔබගේ ${paidCurrency} ${paidAmount.toLocaleString("en-US")} ගෙවීම තහවුරු කරන ලදී.`,
          emailEvent: {
            eventType: "payment_confirmed",
            orderNumber: order.order_number,
            eventTitle: order.event_person_name,
            statusLabel: "Verified",
            amountLabel: `${paidCurrency} ${paidAmount.toLocaleString("en-US")}`,
            transactionReference: txRef,
            actionUrl: `${appUrl}/dashboard`,
          },
        }),
      ]);
    } else if (status === "failed") {
      await Promise.all([
        dispatchNotification({
          recipientRole: "admin",
          type: "payment_failed",
          dedupeKey: `ph-fail-${txRef}`,
          titleEn: `PayHere Payment Failed (${order.order_number})`,
          titleSi: `PayHere ගෙවීම අසාර්ථක විය (${order.order_number})`,
          bodyEn: `PayHere status ${status_code} for ${order.order_number}.`,
          bodySi: `PayHere ගෙවීම අසාර්ථක විය (${order.order_number}).`,
        }),
        dispatchNotification({
          recipientRole: "customer",
          recipientId: order.profile_id,
          recipientEmail: order.customer_email,
          recipientName: order.customer_name,
          language: order.preferred_language,
          type: "payment_failed",
          dedupeKey: `cust-ph-fail-${txRef}`,
          titleEn: `Payment Failed (${order.order_number})`,
          titleSi: `ගෙවීම අසාර්ථක විය (${order.order_number})`,
          bodyEn: `Your PayHere payment could not be completed. Please retry from your order page.`,
          bodySi: `ඔබගේ PayHere ගෙවීම සම්පූර්ණ කිරීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.`,
          emailEvent: {
            eventType: "payment_failed",
            orderNumber: order.order_number,
            statusLabel: "Failed",
            transactionReference: txRef,
            actionUrl: `${appUrl}/order/confirmation?order=${encodeURIComponent(order.order_number)}&id=${encodeURIComponent(order.id)}`,
          },
        }),
      ]);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "PayHere webhook error" }, { status: 500 });
  }
}
