import type { Language } from "@/types/database";

export type CustomerEmailEventType =
  | "registration"
  | "order_confirmation"
  | "order_status_changed"
  | "payment_confirmed"
  | "payment_failed"
  | "revision_updated"
  | "invitation_approved"
  | "invitation_delivered";

export interface BrandedEmailPayload {
  eventType: CustomerEmailEventType;
  recipientEmail: string;
  recipientName: string;
  language: Language;
  orderNumber?: string;
  eventTitle?: string;
  statusLabel?: string;
  amountLabel?: string;
  transactionReference?: string;
  note?: string;
  actionUrl?: string;
  actionLabel?: string;
}

export interface EmailSendResult {
  status: "sent" | "awaiting_provider_config" | "failed";
  provider: "resend" | "none";
  providerMessageId?: string;
  error?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailCopy(payload: BrandedEmailPayload): {
  subject: string;
  headline: string;
  intro: string;
  ctaLabel: string;
} {
  const isSi = payload.language === "si";
  const name = payload.recipientName || (isSi ? "හිතවත් පාරිභෝගිකය" : "Valued Guest");

  switch (payload.eventType) {
    case "registration":
      return {
        subject: isSi
          ? "Moments & Magic වෙත සාදරයෙන් පිළිගනිමු"
          : "Welcome to Moments & Magic — Your Account Is Ready",
        headline: isSi ? `සාදරයෙන් පිළිගනිමු, ${name}!` : `Welcome to Moments & Magic, ${name}`,
        intro: isSi
          ? "ඔබගේ Moments & Magic ගිණුම සාර්ථකව නිර්මාණය කර ඇත. දැන් ඔබට සජීවිකරණ ආරාධනා ඇණවුම් කිරීමට සහ නිරීක්ෂණය කිරීමට හැකිය."
          : "Your customer portal is ready. Explore our animated birthday, wedding, anniversary, and baby shower suites and track every invitation in real time.",
        ctaLabel: payload.actionLabel || (isSi ? "මගේ ගිණුමට පිවිසෙන්න" : "Open Customer Portal"),
      };
    case "order_confirmation":
      return {
        subject: isSi
          ? `ඇණවුම තහවුරු විය (${payload.orderNumber || ""}) — Moments & Magic`
          : `Order Confirmed (${payload.orderNumber || ""}) — Moments & Magic`,
        headline: isSi
          ? `ඔබගේ ඇණවුම අප වෙත ලැබුණි!`
          : `Thank You! Your Order Is Confirmed`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ ඇණවුම (${payload.orderNumber || ""}) සාර්ථකව සටහන් කර ගන්නා ලදී.`
          : `Dear ${name}, we have received your invitation order ${payload.orderNumber || ""} and our studio team is reviewing your details.`,
        ctaLabel: payload.actionLabel || (isSi ? "ඇණවුම බලන්න" : "View Order & Payment"),
      };
    case "order_status_changed":
      return {
        subject: isSi
          ? `ඇණවුම් තත්ත්වය යාවත්කාලීන විය: ${payload.statusLabel || ""}`
          : `Order ${payload.orderNumber || ""} Update: ${payload.statusLabel || ""}`,
        headline: isSi
          ? `ඇණවුම් තත්ත්වය: ${payload.statusLabel || ""}`
          : `Your Order Is Now ${payload.statusLabel || "Updated"}`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ ඇණවුම (${payload.orderNumber || ""}) හි තත්ත්වය යාවත්කාලීන කර ඇත.`
          : `Dear ${name}, your invitation order ${payload.orderNumber || ""} has moved to "${payload.statusLabel || "Updated"}".`,
        ctaLabel: payload.actionLabel || (isSi ? "ප්‍රගතිය බලන්න" : "Track Order Progress"),
      };
    case "payment_confirmed":
      return {
        subject: isSi
          ? `ගෙවීම තහවුරු විය (${payload.orderNumber || ""}) — Moments & Magic`
          : `Payment Verified (${payload.orderNumber || ""}) — Moments & Magic`,
        headline: isSi ? `ඔබගේ ගෙවීම සාර්ථකයි!` : `Payment Confirmed & Verified`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ ගෙවීම සාර්ථකව තහවුරු කරන ලදී. අපගේ නිර්මාණ කණ්ඩායම ඔබගේ ආරාධනාව සකස් කරනු ඇත.`
          : `Dear ${name}, your payment for order ${payload.orderNumber || ""} has been verified. Our design atelier is now crafting your experience.`,
        ctaLabel: payload.actionLabel || (isSi ? "ඇණවුම බලන්න" : "View Order Dashboard"),
      };
    case "payment_failed":
      return {
        subject: isSi
          ? `ගෙවීම අසාර්ථක විය (${payload.orderNumber || ""}) — Moments & Magic`
          : `Payment Action Required (${payload.orderNumber || ""}) — Moments & Magic`,
        headline: isSi ? `ගෙවීම සම්පූර්ණ කිරීමට නොහැකි විය` : `Payment Could Not Be Completed`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ ඇණවුම (${payload.orderNumber || ""}) සඳහා ගෙවීම සම්පූර්ණ වී නොමැත. කරුණාකර නැවත උත්සාහ කරන්න.`
          : `Dear ${name}, we could not complete the payment for order ${payload.orderNumber || ""}. No verified charge was recorded. Please retry from your order page.`,
        ctaLabel: payload.actionLabel || (isSi ? "ගෙවීම නැවත උත්සාහ කරන්න" : "Retry Payment"),
      };
    case "revision_updated":
      return {
        subject: isSi
          ? `සංශෝධන ඉල්ලීම යාවත්කාලීන විය (${payload.orderNumber || ""})`
          : `Revision Update for Order ${payload.orderNumber || ""}`,
        headline: isSi ? `ඔබගේ සංශෝධන ඉල්ලීම යාවත්කාලීන විය` : `Revision Request Update`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ සංශෝධන ඉල්ලීම "${payload.statusLabel || ""}" ලෙස යාවත්කාලීන කර ඇත.`
          : `Dear ${name}, our studio updated your revision request for order ${payload.orderNumber || ""} to "${payload.statusLabel || "updated"}".`,
        ctaLabel: payload.actionLabel || (isSi ? "විස්තර බලන්න" : "View Revision Details"),
      };
    case "invitation_approved":
      return {
        subject: isSi
          ? `ආරාධනාව අනුමත කරන ලදී (${payload.orderNumber || ""})`
          : `Invitation Approved (${payload.orderNumber || ""}) — Moments & Magic`,
        headline: isSi ? `ඔබගේ ආරාධනාව අනුමත විය` : `Your Invitation Design Is Approved`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ ආරාධනාව අනුමත කර ඇති අතර ඉක්මනින් ප්‍රකාශයට පත් කෙරේ.`
          : `Dear ${name}, your personalized invitation for ${payload.orderNumber || "your celebration"} is approved and being prepared for delivery.`,
        ctaLabel: payload.actionLabel || (isSi ? "පාරිභෝගික ගිණුම බලන්න" : "Open Dashboard"),
      };
    case "invitation_delivered":
      return {
        subject: isSi
          ? `ඔබගේ සජීවී ආරාධනාව සූදානම්! — Moments & Magic`
          : `Your Interactive Invitation Is Live! — Moments & Magic`,
        headline: isSi
          ? `සුභ පැතුම්! ඔබගේ ආරාධනාව දැන් සජීවීයි`
          : `Your Digital Invitation Is Live & Ready to Share`,
        intro: isSi
          ? `හිතවත් ${name}, ඔබගේ පුද්ගලීකරණය කළ සජීවිකරණ ආරාධනාව දැන් අමුත්තන් සමඟ බෙදා ගැනීමට සූදානම්.`
          : `Dear ${name}, your personalized interactive invitation is published and ready to share with your guests.`,
        ctaLabel: payload.actionLabel || (isSi ? "ආරාධනාව විවෘත කරන්න" : "Open Live Invitation"),
      };
  }
}

export function renderBrandedEmail(payload: BrandedEmailPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const copy = buildEmailCopy(payload);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const ctaUrl = payload.actionUrl || `${appUrl}/dashboard`;

  const detailRows: { label: string; value: string }[] = [];
  if (payload.orderNumber) detailRows.push({ label: "Order Number", value: payload.orderNumber });
  if (payload.eventTitle) detailRows.push({ label: "Celebration", value: payload.eventTitle });
  if (payload.statusLabel) detailRows.push({ label: "Status", value: payload.statusLabel });
  if (payload.amountLabel) detailRows.push({ label: "Amount", value: payload.amountLabel });
  if (payload.transactionReference) {
    detailRows.push({ label: "Transaction Ref", value: payload.transactionReference });
  }
  if (payload.note) detailRows.push({ label: "Studio Note", value: payload.note });

  const detailsHtml = detailRows.length
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;background-color:#F6EDE5;border:1px solid #E7D8CB;border-radius:14px;padding:16px 20px;">
        ${detailRows
          .map(
            (r) => `<tr>
              <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#76645B;width:40%;">${escapeHtml(r.label)}</td>
              <td style="padding:6px 0;font-size:14px;font-weight:600;color:#352923;text-align:right;">${escapeHtml(r.value)}</td>
            </tr>`
          )
          .join("")}
      </table>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="${payload.language === "si" ? "si" : "en"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F6EDE5;font-family:'DM Sans',Arial,sans-serif;color:#352923;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFCF8;border:1px solid #E7D8CB;border-radius:24px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px 20px;text-align:center;border-bottom:1px solid #E7D8CB;background:linear-gradient(180deg,#FFFCF8 0%,#F6EDE5 100%);">
              <div style="display:inline-block;width:44px;height:44px;line-height:44px;border-radius:50%;background:linear-gradient(135deg,#A66C72,#C5A46D);color:#FFFCF8;font-family:Georgia,serif;font-size:20px;font-weight:bold;margin-bottom:10px;">M</div>
              <div style="font-family:Georgia,serif;font-size:22px;font-weight:600;color:#352923;letter-spacing:0.02em;">Moments &amp; Magic</div>
              <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#A66C72;margin-top:4px;">Don&rsquo;t Just Send an Invitation. Send an Experience.</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-size:26px;line-height:1.25;color:#352923;">${escapeHtml(copy.headline)}</h1>
              <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#6E5C53;">${escapeHtml(copy.intro)}</p>
              ${detailsHtml}
              <div style="text-align:center;margin:28px 0 8px;">
                <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:linear-gradient(90deg,#A66C72,#C68F91);color:#FFFCF8;text-decoration:none;font-size:14px;font-weight:600;padding:14px 30px;border-radius:999px;">${escapeHtml(copy.ctaLabel)}</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#FAF4EE;border-top:1px solid #E7D8CB;text-align:center;font-size:12px;color:#76645B;">
              &copy; ${new Date().getFullYear()} Moments &amp; Magic &bull; Colombo &bull; Serving Worldwide
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "MOMENTS & MAGIC",
    copy.headline,
    "",
    copy.intro,
    "",
    ...detailRows.map((r) => `${r.label}: ${r.value}`),
    "",
    `${copy.ctaLabel}: ${ctaUrl}`,
  ].join("\n");

  return { subject: copy.subject, html, text };
}

export async function sendBrandedEmail(
  payload: BrandedEmailPayload
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "Moments & Magic <conciergemomentsandmagic@gmail.com>";

  if (!apiKey) {
    return {
      status: "awaiting_provider_config",
      provider: "none",
    };
  }

  try {
    const rendered = renderBrandedEmail(payload);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [payload.recipientEmail],
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "Email provider error");
      return {
        status: "failed",
        provider: "resend",
        error: errText.slice(0, 200),
      };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return {
      status: "sent",
      provider: "resend",
      providerMessageId: data.id,
    };
  } catch (err) {
    return {
      status: "failed",
      provider: "resend",
      error: err instanceof Error ? err.message : "Network error sending email",
    };
  }
}
