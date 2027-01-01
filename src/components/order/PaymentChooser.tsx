"use client";

import React, { useState } from "react";
import { Building2, Check, CheckCircle2, Copy, Loader2, MessageCircle } from "lucide-react";

export interface BankAccountDetails {
  bankName?: string;
  branch?: string;
  accountName?: string;
  accountNumber?: string;
  instructions?: string;
  isDemo?: boolean;
}

interface PaymentChooserProps {
  orderId: string;
  orderNumber: string;
  orderToken?: string;
  currency: "LKR" | "USD";
  amount: number;
  bankDetails?: BankAccountDetails;
}

export function PaymentChooser({
  orderId,
  orderNumber,
  orderToken,
  currency,
  amount,
  bankDetails,
}: PaymentChooserProps) {
  const bankName = bankDetails?.bankName || "Commercial Bank (DEMO)";
  const branch = bankDetails?.branch || "Colombo Main Branch (DEMO)";
  const accountName = bankDetails?.accountName || "Moments & Magic Studio (DEMO)";
  const accountNumber = bankDetails?.accountNumber || "8001 2345 6789 (DEMO)";
  const instructions =
    bankDetails?.instructions ||
    "Please include your Order Number as the transfer reference and send your deposit slip on WhatsApp for fast verification.";
  const isDemo = !bankDetails?.accountNumber;

  const [referenceNote, setReferenceNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s*\(DEMO\)\s*/i, ""));
      setCopiedAcc(true);
      window.setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmitTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          gateway: "manual",
          orderToken,
          referenceNote: referenceNote.trim() || orderNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit bank transfer details.");
        return;
      }
      setSubmittedRef(data.transactionReference);
    } catch {
      setError("Network error while recording your bank transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = encodeURIComponent(
    `Hi Moments & Magic! I have completed a bank transfer for Order ${orderNumber} (${currency} ${Number(amount).toLocaleString("en-US")}). Reference: ${submittedRef || referenceNote || orderNumber}. I will attach my receipt here.`
  );

  return (
    <div className="rounded-3xl border border-[#F0DCE3] bg-[#FFFFFF] p-6 sm:p-8 shadow-sm space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F8E8ED] border border-[#E8A0B5]/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8D3155]">
          <Building2 className="w-3.5 h-3.5 text-[#C6537B]" />
          <span>Bank Transfer Only</span>
        </div>
        <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#30232A]">
          Complete Payment ({currency} {Number(amount).toLocaleString("en-US")})
        </h2>
        <p className="text-sm text-[#81727A]">
          Order Reference: <strong className="text-[#30232A]">{orderNumber}</strong>. Transfer the
          amount to the account below, then submit your reference for admin approval.
        </p>
      </div>

      {/* Bank Account Details Box */}
      <div className="rounded-2xl border border-[#C6A15B]/50 bg-[#FFF9F8] p-5 space-y-3">
        {isDemo && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C6537B]">
            Demo Bank Details — Admin can update these in /admin → Settings
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#81727A]">Bank</span>
            <span className="font-semibold text-[#30232A]">{bankName}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#81727A]">Branch</span>
            <span className="font-semibold text-[#30232A]">{branch}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#81727A]">
              Account Name
            </span>
            <span className="font-semibold text-[#30232A]">{accountName}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#81727A]">
              Account Number
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#8D3155] tabular-nums">{accountNumber}</span>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="inline-flex items-center gap-1 rounded-full border border-[#F0DCE3] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#30232A] hover:border-[#C6537B]"
              >
                {copiedAcc ? (
                  <>
                    <Check className="w-3 h-3 text-[#C6537B]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[#C6A15B]" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        <p className="text-xs text-[#81727A] pt-2 border-t border-[#F0DCE3]">{instructions}</p>
      </div>

      {error && (
        <div className="rounded-xl bg-[#F8E8ED] border border-[#C6537B]/40 px-4 py-3 text-sm text-[#8D3155]">
          {error}
        </div>
      )}

      {submittedRef ? (
        <div className="rounded-2xl border border-[#C6A15B] bg-[#FFF9F8] p-5 space-y-3 text-center">
          <CheckCircle2 className="w-9 h-9 mx-auto text-[#C6537B]" />
          <p className="font-semibold text-[#30232A]">
            Bank Transfer Submitted for Admin Approval!
          </p>
          <p className="text-xs text-[#81727A]">
            Reference recorded: <strong className="text-[#8D3155]">{submittedRef}</strong>. Our
            team will verify your payment and update your order status shortly.
          </p>
          <a
            href={`https://wa.me/94714841616?text=${waMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] text-[#FFFFFF] px-6 py-2.5 text-sm font-semibold shadow-sm hover:opacity-95"
          >
            <MessageCircle className="w-4 h-4" />
            Send Receipt on WhatsApp (071 484 1616)
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmitTransfer} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#81727A] mb-1.5">
              Transfer Reference / Slip Number (Optional)
            </label>
            <input
              type="text"
              value={referenceNote}
              onChange={(e) => setReferenceNote(e.target.value)}
              placeholder={`e.g. ${orderNumber} or bank slip reference`}
              className="w-full rounded-xl border border-[#F0DCE3] bg-[#FFF9F8] px-4 py-2.5 text-sm text-[#30232A] focus:outline-none focus:border-[#C6537B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#C6537B] text-[#FFFFFF] px-6 py-3 text-sm font-semibold shadow-sm hover:bg-[#A83D65] transition-colors disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>I Have Completed Bank Transfer</span>
            </button>

            <a
              href={`https://wa.me/94714841616?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#25D366] bg-[#FFFFFF] text-[#171923] px-5 py-3 text-sm font-semibold hover:bg-[#F3FCF6] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Send Slip on WhatsApp</span>
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
