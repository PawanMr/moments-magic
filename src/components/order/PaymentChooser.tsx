"use client";

import React, { useState } from "react";
import { CreditCard, Globe2, Info, Loader2 } from "lucide-react";

interface PaymentChooserProps {
  orderId: string;
  orderNumber: string;
  orderToken?: string;
  currency: "LKR" | "USD";
  amount: number;
}

export function PaymentChooser({
  orderId,
  orderNumber,
  orderToken,
  currency,
  amount,
}: PaymentChooserProps) {
  const [loadingGateway, setLoadingGateway] = useState<"stripe" | "payhere" | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startPayment = async (gateway: "stripe" | "payhere") => {
    setError(null);
    setStatusMessage(null);
    setLoadingGateway(gateway);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, gateway, orderToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate payment.");
        return;
      }

      if (!data.configured) {
        setStatusMessage(
          `${data.message} (Reference recorded: ${data.transactionReference})`
        );
        return;
      }

      if (gateway === "stripe" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (gateway === "payhere" && data.endpoint && data.fields) {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = data.endpoint;
        Object.entries(data.fields as Record<string, string>).forEach(([k, v]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = k;
          input.value = v;
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
      }
    } catch {
      setError("Network error while connecting to payment gateway.");
    } finally {
      setLoadingGateway(null);
    }
  };

  return (
    <div className="rounded-3xl border border-[#E7D8CB] bg-[#FFFCF8] p-6 sm:p-8 space-y-5">
      <div className="space-y-1">
        <h2 className="font-serif-luxury text-2xl font-semibold">
          Complete Payment ({currency} {Number(amount).toLocaleString("en-US")})
        </h2>
        <p className="text-sm text-[#76645B]">
          Order Reference: <strong>{orderNumber}</strong>. Payment verification is processed
          securely via server-side gateway webhooks or administrator confirmation.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-[#A66C72]/10 border border-[#A66C72]/30 px-4 py-3 text-sm text-[#A66C72]">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="rounded-2xl bg-[#F6EDE5] border border-[#C5A46D] px-4 py-3.5 text-sm text-[#352923] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#A66C72] shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => startPayment("payhere")}
          disabled={loadingGateway !== null}
          className="rounded-2xl border border-[#C5A46D] bg-[#F6EDE5]/60 p-5 text-left hover:bg-[#F6EDE5] transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-[#352923]">
              Sri Lanka Local Gateway (PayHere)
            </span>
            {loadingGateway === "payhere" ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#A66C72]" />
            ) : (
              <CreditCard className="w-4 h-4 text-[#A66C72]" />
            )}
          </div>
          <p className="text-xs text-[#76645B]">
            Pay in LKR via Visa, Mastercard, Genie, Frimi, or local bank accounts.
          </p>
        </button>

        <button
          type="button"
          onClick={() => startPayment("stripe")}
          disabled={loadingGateway !== null}
          className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] p-5 text-left hover:border-[#C5A46D] transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-[#352923]">
              International Checkout (Stripe)
            </span>
            {loadingGateway === "stripe" ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#A66C72]" />
            ) : (
              <Globe2 className="w-4 h-4 text-[#C5A46D]" />
            )}
          </div>
          <p className="text-xs text-[#76645B]">
            Pay in USD for US, UK, Canada, Australia &amp; global cards.
          </p>
        </button>
      </div>
    </div>
  );
}
