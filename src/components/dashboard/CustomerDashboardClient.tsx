"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MapPin,
  MessageSquarePlus,
  Package as PackageIcon,
  Share2,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { GuestAndPlanningPanel } from "@/components/dashboard/GuestAndPlanningPanel";
import type {
  AuthSession,
  Invitation,
  Language,
  Notification,
  Order,
  OrderStatus,
  OrderUpload,
  Package as PackageRecord,
  Payment,
  Revision,
  Template,
} from "@/types/database";

interface CustomerDashboardClientProps {
  session: AuthSession;
  initialPhone?: string;
  initialFullName?: string;
  initialCountry?: string;
  initialLanguage?: Language;
  orders: Order[];
  invitations: Invitation[];
  revisions: Revision[];
  payments?: Payment[];
  uploads?: OrderUpload[];
  templates?: Template[];
  packages?: PackageRecord[];
  dbNotifications?: Notification[];
}

type DashboardTab = "orders" | "invitations" | "guests" | "planning" | "notifications" | "settings";

const TIMELINE_STEPS: { key: OrderStatus; en: string; si: string }[] = [
  { key: "Pending", en: "Pending", si: "පොරොත්තු" },
  { key: "Reviewing", en: "Reviewing", si: "පරීක්ෂාවේ" },
  { key: "Awaiting Payment", en: "Awaiting Payment", si: "ගෙවීමට ඇත" },
  { key: "Paid", en: "Paid", si: "ගෙවූ" },
  { key: "Designing", en: "Designing", si: "නිර්මාණයේ" },
  { key: "Delivered", en: "Delivered", si: "භාර දුන්" },
];

function getTimelineIndex(status: OrderStatus): number {
  if (status === "Revision Requested" || status === "Approved") return 4;
  if (status === "Cancelled") return -1;
  return TIMELINE_STEPS.findIndex((s) => s.key === status);
}

export function CustomerDashboardClient({
  session,
  initialPhone = "",
  initialFullName,
  initialCountry,
  initialLanguage,
  orders,
  invitations,
  revisions,
  payments = [],
  uploads = [],
  templates = [],
  packages = [],
  dbNotifications = [],
}: CustomerDashboardClientProps) {
  const { t, language, setLanguage } = useI18n();
  const router = useRouter();
  const isSi = language === "si";

  const [activeTab, setActiveTab] = useState<DashboardTab>("orders");
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [sharedSlug, setSharedSlug] = useState<string | null>(null);
  const [revisionOrderId, setRevisionOrderId] = useState<string | null>(null);
  const [revisionText, setRevisionText] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revFeedback, setRevFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Profile form state
  const [fullName, setFullName] = useState(initialFullName || session.fullName);
  const [phone, setPhone] = useState(initialPhone);
  const [country, setCountry] = useState(initialCountry || session.country);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    initialLanguage || session.preferredLanguage
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const invMap = useMemo(() => new Map(invitations.map((i) => [i.id, i])), [invitations]);
  const tplMap = useMemo(() => new Map(templates.map((tpl) => [tpl.id, tpl])), [templates]);
  const pkgMap = useMemo(() => new Map(packages.map((p) => [p.id, p])), [packages]);

  const deliveredInvitations = useMemo(
    () => invitations.filter((inv) => inv.status === "published"),
    [invitations]
  );

  const inProgressCount = useMemo(
    () =>
      orders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length,
    [orders]
  );

  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const [markingRead, setMarkingRead] = useState(false);

  const notifications = useMemo(() => {
    if (dbNotifications.length > 0) {
      return dbNotifications.map((n) => ({
        id: n.id,
        kind: n.type.includes("payment")
          ? ("payment" as const)
          : n.type.includes("invitation")
            ? ("delivery" as const)
            : n.type.includes("revision")
              ? ("revision" as const)
              : ("order" as const),
        title: isSi ? n.title_si : n.title_en,
        detail: isSi ? n.body_si : n.body_en,
        timestamp: n.created_at,
        isRead: Boolean(n.is_read || readIds[n.id]),
        isDb: true,
        referenceId: n.reference_id,
      }));
    }

    const items: {
      id: string;
      kind: "order" | "payment" | "revision" | "delivery";
      title: string;
      detail: string;
      timestamp: string;
      isRead: boolean;
      isDb: boolean;
      referenceId?: string | null;
    }[] = [];

    for (const order of orders) {
      items.push({
        id: `ord-${order.id}`,
        kind: "order",
        title: isSi
          ? `ඇණවුම ${order.order_number}: ${order.status}`
          : `Order ${order.order_number}: ${order.status}`,
        detail: `${order.event_person_name} • ${order.event_type} (${order.event_date})`,
        timestamp: order.updated_at || order.created_at,
        isRead: true,
        isDb: false,
        referenceId: order.id,
      });

      const linkedInv = order.invitation_id ? invMap.get(order.invitation_id) : undefined;
      if (linkedInv && linkedInv.status === "published") {
        items.push({
          id: `del-${linkedInv.id}`,
          kind: "delivery",
          title: isSi
            ? `ආරාධනාව ප්‍රකාශයට පත් කරන ලදී`
            : `Invitation Delivered & Live`,
          detail: `${linkedInv.title} — /i/${linkedInv.slug}`,
          timestamp: linkedInv.published_at || linkedInv.updated_at,
          isRead: true,
          isDb: false,
          referenceId: linkedInv.slug,
        });
      }
    }

    for (const pay of payments) {
      items.push({
        id: `pay-${pay.id}`,
        kind: "payment",
        title: isSi
          ? `ගෙවීම් තත්ත්වය: ${pay.status}`
          : `Payment ${pay.status.toUpperCase()} (${pay.gateway})`,
        detail: `${pay.currency} ${Number(pay.amount).toLocaleString("en-US")}${
          pay.transaction_reference ? ` • Ref: ${pay.transaction_reference}` : ""
        }`,
        timestamp: pay.verified_at || pay.created_at,
        isRead: true,
        isDb: false,
        referenceId: pay.order_id,
      });
    }

    for (const rev of revisions) {
      items.push({
        id: `rev-${rev.id}`,
        kind: "revision",
        title: isSi
          ? `සංශෝධන ඉල්ලීම (${rev.status})`
          : `Revision Update: ${rev.status}`,
        detail: rev.admin_response || rev.message,
        timestamp: rev.updated_at || rev.created_at,
        isRead: true,
        isDb: false,
        referenceId: rev.order_id,
      });
    }

    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [dbNotifications, readIds, orders, payments, revisions, invMap, isSi]);

  const handleMarkNotificationsRead = async (notificationId?: string) => {
    setMarkingRead(true);
    try {
      const res = await fetch("/api/customer/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notificationId ? { notificationId } : {}),
      });
      if (res.ok) {
        if (notificationId) {
          setReadIds((prev) => ({ ...prev, [notificationId]: true }));
        } else {
          const all: Record<string, boolean> = {};
          for (const n of notifications) all[n.id] = true;
          setReadIds(all);
        }
        router.refresh();
      }
    } finally {
      setMarkingRead(false);
    }
  };

  const handleCopy = async (slug: string) => {
    try {
      const url = `${window.location.origin}/i/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleShare = async (inv: Invitation) => {
    const url = `${window.location.origin}/i/${inv.slug}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: inv.title,
          text: isSi
            ? "අපගේ සුන්දර ඩිජිටල් ආරාධනාව බලන්න:"
            : "You are warmly invited! Open our digital invitation:",
          url,
        });
        setSharedSlug(inv.slug);
        setTimeout(() => setSharedSlug(null), 2000);
        return;
      } catch {
        // Fallback to clipboard copy if user cancels or share fails
      }
    }
    await handleCopy(inv.slug);
  };

  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionOrderId) return;
    setRevSubmitting(true);
    setRevFeedback(null);
    try {
      const res = await fetch("/api/customer/revisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: revisionOrderId, message: revisionText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevFeedback({
          type: "error",
          text: data.error || "Unable to submit revision request.",
        });
      } else {
        setRevFeedback({
          type: "success",
          text: isSi
            ? "ඔබගේ සංශෝධන ඉල්ලීම සාර්ථකව යොමු කරන ලදී!"
            : "Revision request submitted! Our studio will review it shortly.",
        });
        setRevisionText("");
        setRevisionOrderId(null);
        router.refresh();
      }
    } catch {
      setRevFeedback({
        type: "error",
        text: "Network error while submitting revision request.",
      });
    } finally {
      setRevSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    setProfileError(null);
    try {
      const res = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, country, preferredLanguage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Unable to update profile.");
      } else {
        setProfileSaved(true);
        setLanguage(preferredLanguage);
        router.refresh();
      }
    } catch {
      setProfileError("Network error while saving profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/auth/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const tabs: { id: DashboardTab; label: string; count?: number }[] = [
    { id: "orders", label: isSi ? "මගේ ඇණවුම්" : "Orders", count: orders.length },
    {
      id: "invitations",
      label: isSi ? "භාර දුන් ආරාධනා" : "Delivered Invitations",
      count: deliveredInvitations.length,
    },
    { id: "guests", label: isSi ? "අමුත්තන්" : "Guest List" },
    { id: "planning", label: isSi ? "සැලසුම් මෙවලම්" : "Planning Tools" },
    {
      id: "notifications",
      label: isSi ? "දැනුම්දීම්" : "Notifications",
      count: notifications.length,
    },
    { id: "settings", label: isSi ? "ගිණුම් සැකසුම්" : "Account Settings" },
  ];

  return (
    <div className="space-y-8">
      {/* Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="luxury-card rounded-3xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
            {isSi ? "මුළු ඇණවුම්" : "Total Orders"}
          </p>
          <p className="font-serif-luxury text-3xl font-semibold text-[#352923]">
            {orders.length}
          </p>
        </div>
        <div className="luxury-card rounded-3xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
            {isSi ? "ක්‍රියාත්මක වෙමින්" : "In Progress"}
          </p>
          <p className="font-serif-luxury text-3xl font-semibold text-[#A66C72]">
            {inProgressCount}
          </p>
        </div>
        <div className="luxury-card rounded-3xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
            {isSi ? "සජීවී ආරාධනා" : "Live Invitations"}
          </p>
          <p className="font-serif-luxury text-3xl font-semibold text-[#C5A46D]">
            {deliveredInvitations.length}
          </p>
        </div>
        <div className="luxury-card rounded-3xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-[#76645B]">
            {isSi ? "සංශෝධන" : "Revisions"}
          </p>
          <p className="font-serif-luxury text-3xl font-semibold text-[#352923]">
            {revisions.length}
          </p>
        </div>
      </div>

      {/* Navigation Tabs + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7D8CB] pb-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Customer portal sections">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`touch-manipulation inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#352923] text-[#FFFCF8]"
                    : "border border-[#E7D8CB] bg-[#FFFCF8] text-[#352923] hover:border-[#C5A46D]"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      active ? "bg-[#FFFCF8]/20 text-[#FFFCF8]" : "bg-[#F6EDE5] text-[#A66C72]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/order"
            className="touch-manipulation rounded-full bg-gradient-to-r from-[#A66C72] to-[#C68F91] px-5 py-2 text-xs font-semibold text-[#FFFCF8]"
          >
            + {isSi ? "නව ඇණවුමක්" : "New Order"}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-semibold text-[#76645B] hover:border-[#A66C72] hover:text-[#352923]"
          >
            {loggingOut ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LogOut className="w-3.5 h-3.5" />
            )}
            <span>{isSi ? "පිටවන්න" : "Log Out"}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === "orders" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {revFeedback && (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  revFeedback.type === "error"
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-[#C5A46D] bg-[#F6EDE5] text-[#352923]"
                }`}
              >
                {revFeedback.text}
              </div>
            )}

            {orders.length === 0 ? (
              <div className="luxury-card rounded-3xl p-10 text-center space-y-4">
                <PackageIcon className="w-10 h-10 mx-auto text-[#C5A46D]" />
                <p className="font-serif-luxury text-2xl">
                  {isSi ? "තවම ඇණවුම් නොමැත" : "No orders yet"}
                </p>
                <p className="text-sm text-[#76645B] max-w-md mx-auto">
                  {isSi
                    ? "ඔබගේ පළමු සජීවිකරණ ආරාධනාව නිර්මාණය කිරීම ආරම්භ කරන්න."
                    : "Start creating your personalized animated invitation and track every milestone here."}
                </p>
                <Link
                  href="/gallery"
                  className="inline-block rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-3 text-xs font-semibold"
                >
                  {isSi ? "ආකෘති බලන්න" : "Explore Templates"}
                </Link>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => {
                  const linkedInv = order.invitation_id
                    ? invMap.get(order.invitation_id)
                    : undefined;
                  const tpl = order.template_id ? tplMap.get(order.template_id) : undefined;
                  const pkg = order.package_id ? pkgMap.get(order.package_id) : undefined;
                  const orderRevisions = revisions.filter((r) => r.order_id === order.id);
                  const orderUploads = uploads.filter((u) => u.order_id === order.id);
                  const timelineIdx = getTimelineIndex(order.status);
                  const isExpanded = Boolean(expandedOrders[order.id]);
                  const canRequestRevision = order.status !== "Cancelled";

                  return (
                    <div key={order.id} className="luxury-card rounded-3xl p-5 sm:p-6 space-y-5">
                      {/* Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7D8CB] pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-widest text-[#A66C72]">
                              {order.order_number}
                            </span>
                            {tpl && (
                              <span className="rounded-full bg-[#F6EDE5] px-2.5 py-0.5 text-[11px] font-medium text-[#352923]">
                                {isSi ? tpl.name_si : tpl.name_en}
                              </span>
                            )}
                            {pkg && (
                              <span className="rounded-full border border-[#C5A46D]/50 px-2.5 py-0.5 text-[11px] font-medium text-[#76645B]">
                                {isSi ? pkg.name_si : pkg.name_en}
                              </span>
                            )}
                          </div>
                          <h3 className="font-serif-luxury text-2xl font-semibold">
                            {order.event_person_name}
                            {order.partner_name ? ` & ${order.partner_name}` : ""}
                          </h3>
                          <p className="text-xs text-[#76645B] flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" />
                              {order.event_date} • {order.event_time}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#A66C72]" />
                              {order.event_venue}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-[#352923] text-[#FFFCF8] px-3 py-1 text-xs font-medium">
                            {order.status}
                          </span>
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${
                              order.payment_status === "verified"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-[#C5A46D] bg-[#F6EDE5] text-[#352923]"
                            }`}
                          >
                            {isSi ? "ගෙවීම" : "Payment"}: {order.payment_status}
                          </span>
                        </div>
                      </div>

                      {/* Visual Order Status Timeline */}
                      {order.status === "Cancelled" ? (
                        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-800 font-medium">
                          {isSi ? "මෙම ඇණවුම අවලංගු කර ඇත." : "This order has been cancelled."}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#76645B]">
                            <span>{isSi ? "ඇණවුම් ප්‍රගතිය" : "Order Progress"}</span>
                            {order.status === "Revision Requested" && (
                              <span className="font-semibold text-[#A66C72]">
                                Revision Requested
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {TIMELINE_STEPS.map((step, idx) => {
                              const reached = idx <= timelineIdx;
                              return (
                                <div
                                  key={step.key}
                                  className={`rounded-xl px-2.5 py-2 text-center border transition-colors ${
                                    reached
                                      ? "border-[#C5A46D] bg-[#F6EDE5] text-[#352923]"
                                      : "border-[#E7D8CB]/70 bg-[#FFFCF8] text-[#76645B]/70"
                                  }`}
                                >
                                  <div className="flex items-center justify-center mb-1">
                                    <CheckCircle2
                                      className={`w-3.5 h-3.5 ${
                                        reached ? "text-[#A66C72]" : "text-[#E7D8CB]"
                                      }`}
                                    />
                                  </div>
                                  <span className="block text-[10px] font-semibold leading-tight">
                                    {isSi ? step.si : step.en}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Delivered Invitation URL */}
                      {linkedInv && linkedInv.status === "published" && (
                        <div className="rounded-2xl bg-[#F6EDE5]/80 border border-[#C5A46D]/50 p-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#A66C72]">
                              {isSi ? "ඔබේ සජීවී ආරාධනා සබැඳිය" : "Your Live Invitation Link"}
                            </span>
                            <p className="text-sm font-semibold text-[#352923]">
                              /i/{linkedInv.slug}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(linkedInv.slug)}
                              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF8] border border-[#E7D8CB] px-3.5 py-1.5 text-xs font-semibold hover:border-[#C5A46D]"
                            >
                              {copiedSlug === linkedInv.slug ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#A66C72]" />
                                  <span>{t.actions.copied}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-[#C5A46D]" />
                                  <span>{t.actions.copyLink}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleShare(linkedInv)}
                              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF8] border border-[#E7D8CB] px-3.5 py-1.5 text-xs font-semibold hover:border-[#C5A46D]"
                            >
                              <Share2 className="w-3.5 h-3.5 text-[#A66C72]" />
                              <span>
                                {sharedSlug === linkedInv.slug
                                  ? "Shared!"
                                  : isSi
                                    ? "බෙදාගන්න"
                                    : "Share"}
                              </span>
                            </button>
                            <Link
                              href={`/i/${linkedInv.slug}`}
                              target="_blank"
                              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full bg-[#A66C72] text-[#FFFCF8] px-4 py-1.5 text-xs font-semibold"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>{isSi ? "විවෘත කරන්න" : "Open Invitation"}</span>
                            </Link>
                          </div>
                        </div>
                      )}

                      {/* Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="text-sm font-semibold text-[#352923]">
                          {isSi ? "මුළු මුදල" : "Total"}: {order.currency}{" "}
                          {Number(order.total_amount).toLocaleString("en-US")}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => toggleOrderDetails(order.id)}
                            className="touch-manipulation inline-flex items-center gap-1 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-1.5 text-xs font-semibold hover:border-[#C5A46D]"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                <span>{isSi ? "විස්තර සඟවන්න" : "Hide Details"}</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                <span>{isSi ? "විස්තර බලන්න" : "Order Details"}</span>
                              </>
                            )}
                          </button>

                          {order.payment_status !== "verified" && order.status !== "Cancelled" && (
                            <Link
                              href={`/order/confirmation?order=${encodeURIComponent(order.order_number)}&id=${encodeURIComponent(order.id)}`}
                              className="touch-manipulation rounded-full border border-[#C5A46D] px-4 py-1.5 text-xs font-semibold text-[#352923] hover:bg-[#F6EDE5]"
                            >
                              {isSi ? "ගෙවීම සම්පූර්ණ කරන්න" : "Complete Payment"}
                            </Link>
                          )}

                          {canRequestRevision && (
                            <button
                              type="button"
                              onClick={() =>
                                setRevisionOrderId(
                                  revisionOrderId === order.id ? null : order.id
                                )
                              }
                              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-1.5 text-xs font-semibold hover:border-[#A66C72]"
                            >
                              <MessageSquarePlus className="w-3.5 h-3.5 text-[#A66C72]" />
                              <span>{t.actions.requestRevision}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expanded Order Details & Uploaded Photos */}
                      {isExpanded && (
                        <div className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] p-4 space-y-3 text-xs">
                          <div>
                            <p className="uppercase tracking-wider text-[#76645B] font-semibold mb-1">
                              {isSi ? "ආරාධනා පණිවිඩය" : "Invitation Message"}
                            </p>
                            <p className="text-[#352923] leading-relaxed">
                              {order.invitation_message}
                            </p>
                          </div>
                          {(order.preferred_colors || order.additional_instructions) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              {order.preferred_colors && (
                                <div>
                                  <p className="uppercase tracking-wider text-[#76645B] font-semibold">
                                    Preferred Colors
                                  </p>
                                  <p className="text-[#352923]">{order.preferred_colors}</p>
                                </div>
                              )}
                              {order.additional_instructions && (
                                <div>
                                  <p className="uppercase tracking-wider text-[#76645B] font-semibold">
                                    Additional Instructions
                                  </p>
                                  <p className="text-[#352923]">
                                    {order.additional_instructions}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                          {orderUploads.length > 0 && (
                            <div className="pt-2">
                              <p className="uppercase tracking-wider text-[#76645B] font-semibold mb-2 flex items-center gap-1.5">
                                <ImageIcon className="w-3.5 h-3.5 text-[#A66C72]" />
                                <span>
                                  {isSi ? "උඩුගත කළ ඡායාරූප" : "Uploaded Photos"} ({orderUploads.length})
                                </span>
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {orderUploads.map((up) => (
                                  <a
                                    key={up.id}
                                    href={up.file_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-16 h-16 rounded-xl overflow-hidden border border-[#E7D8CB]"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={up.file_url}
                                      alt={up.file_name}
                                      className="w-full h-full object-cover"
                                    />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Revision Form */}
                      {revisionOrderId === order.id && (
                        <form onSubmit={handleRequestRevision} className="pt-2 space-y-3">
                          <textarea
                            rows={3}
                            required
                            minLength={5}
                            value={revisionText}
                            onChange={(e) => setRevisionText(e.target.value)}
                            placeholder="Describe any edits to names, timing, colors, or wording..."
                            className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2.5 text-sm"
                          />
                          <button
                            type="submit"
                            disabled={revSubmitting}
                            className="touch-manipulation rounded-full bg-[#352923] text-[#FFFCF8] px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            {revSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            <span>
                              {isSi ? "සංශෝධන ඉල්ලීම යවන්න" : "Send Revision Request"}
                            </span>
                          </button>
                        </form>
                      )}

                      {/* Revision History */}
                      {orderRevisions.length > 0 && (
                        <div className="pt-2 border-t border-[#E7D8CB]/60 space-y-2">
                          <p className="text-[11px] uppercase tracking-wider text-[#76645B] font-semibold">
                            {isSi ? "සංශෝධන ඉතිහාසය" : "Revision History"}
                          </p>
                          {orderRevisions.map((rev) => (
                            <div
                              key={rev.id}
                              className="rounded-xl bg-[#FFFCF8] border border-[#E7D8CB] p-3 text-xs space-y-1"
                            >
                              <div className="flex justify-between">
                                <span className="font-semibold text-[#A66C72] uppercase">
                                  {rev.status}
                                </span>
                                <span className="text-[#76645B]">
                                  {new Date(rev.created_at).toLocaleDateString()}
                                </span>
                              </div>
                              <p>{rev.message}</p>
                              {rev.admin_response && (
                                <p className="text-[#76645B] italic">
                                  Studio Note: {rev.admin_response}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar: Quick Notifications & Profile Summary */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="luxury-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E7D8CB] pb-3">
                <h2 className="font-serif-luxury text-xl font-semibold flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#A66C72]" />
                  <span>{isSi ? "නවතම දැනුම්දීම්" : "Recent Updates"}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("notifications")}
                  className="text-xs font-semibold text-[#A66C72] hover:underline"
                >
                  {isSi ? "සියල්ල" : "View All"}
                </button>
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-[#76645B]">
                  {isSi ? "තවම දැනුම්දීම් නොමැත." : "No updates yet."}
                </p>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-2xl bg-[#FFFCF8] border border-[#E7D8CB] p-3 space-y-1"
                    >
                      <p className="text-xs font-semibold text-[#352923]">{n.title}</p>
                      <p className="text-[11px] text-[#76645B] line-clamp-2">{n.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="luxury-card rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2 border-b border-[#E7D8CB] pb-3">
                <UserCheck className="w-4 h-4 text-[#A66C72]" />
                <h2 className="font-serif-luxury text-xl font-semibold">
                  {isSi ? "පාරිභෝගික ගිණුම" : "Customer Profile"}
                </h2>
              </div>
              <p className="text-sm font-semibold text-[#352923]">{fullName}</p>
              <p className="text-xs text-[#76645B]">{session.email}</p>
              <p className="text-xs text-[#76645B]">
                {country} • {preferredLanguage === "si" ? "සිංහල" : "English"}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className="w-full py-2 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] text-xs font-semibold hover:border-[#C5A46D]"
              >
                {isSi ? "ගිණුම සංස්කරණය" : "Edit Profile & Preferences"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: DELIVERED INVITATIONS */}
      {activeTab === "invitations" && (
        <div className="space-y-6">
          {invitations.length === 0 ? (
            <div className="luxury-card rounded-3xl p-10 text-center space-y-3">
              <Sparkles className="w-10 h-10 mx-auto text-[#C5A46D]" />
              <p className="font-serif-luxury text-2xl">
                {isSi ? "තවම ආරාධනා භාර දී නොමැත" : "No delivered invitations yet"}
              </p>
              <p className="text-sm text-[#76645B] max-w-md mx-auto">
                {isSi
                  ? "ඔබගේ ඇණවුම නිර්මාණය කර ප්‍රකාශයට පත් කළ පසු මෙහි දිස්වනු ඇත."
                  : "Once our studio finishes crafting and publishing your invitation, its live link and preview will appear here."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {invitations.map((inv) => (
                <div key={inv.id} className="luxury-card rounded-3xl p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] uppercase tracking-widest text-[#A66C72] font-semibold">
                        {inv.template_type}
                      </span>
                      <h3 className="font-serif-luxury text-2xl font-semibold text-[#352923]">
                        {inv.title}
                      </h3>
                      <p className="text-xs text-[#76645B] mt-0.5">/i/{inv.slug}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        inv.status === "published"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-[#F6EDE5] text-[#76645B] border border-[#E7D8CB]"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(inv.slug)}
                      className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-semibold hover:border-[#C5A46D]"
                    >
                      {copiedSlug === inv.slug ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#A66C72]" />
                          <span>{t.actions.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#C5A46D]" />
                          <span>{t.actions.copyLink}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(inv)}
                      className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-semibold hover:border-[#C5A46D]"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#A66C72]" />
                      <span>{sharedSlug === inv.slug ? "Shared!" : "Share URL"}</span>
                    </button>
                    {inv.status === "published" && (
                      <Link
                        href={`/i/${inv.slug}`}
                        target="_blank"
                        className="touch-manipulation inline-flex items-center gap-1.5 rounded-full bg-[#352923] text-[#FFFCF8] px-4 py-2 text-xs font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isSi ? "ආරාධනාව විවෘත කරන්න" : "Open Invitation"}</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NOTIFICATIONS */}
      {activeTab === "notifications" && (
        <div className="luxury-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7D8CB] pb-3">
            <h2 className="font-serif-luxury text-2xl font-semibold flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#A66C72]" />
              <span>{isSi ? "ඇණවුම් සහ ගෙවීම් දැනුම්දීම්" : "Notification Center"}</span>
            </h2>
            {notifications.some((n) => !n.isRead) && (
              <button
                type="button"
                disabled={markingRead}
                onClick={() => handleMarkNotificationsRead()}
                className="touch-manipulation rounded-full bg-[#352923] text-[#FFFCF8] px-4 py-1.5 text-xs font-semibold"
              >
                {isSi ? "සියල්ල කියවූ ලෙස" : "Mark All Read"}
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-[#76645B] py-4">
              {isSi ? "තවම දැනුම්දීම් නොමැත." : "You have no notifications yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-4 flex flex-wrap items-start justify-between gap-3 ${
                    n.isRead
                      ? "border-[#E7D8CB] bg-[#FFFCF8]"
                      : "border-[#C5A46D] bg-[#F6EDE5]/80"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#F6EDE5] flex items-center justify-center shrink-0 text-[#A66C72]">
                      {n.kind === "payment" ? (
                        <CreditCard className="w-4 h-4" />
                      ) : n.kind === "delivery" ? (
                        <Sparkles className="w-4 h-4" />
                      ) : n.kind === "revision" ? (
                        <MessageSquarePlus className="w-4 h-4" />
                      ) : (
                        <PackageIcon className="w-4 h-4" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#352923]">{n.title}</p>
                      <p className="text-xs text-[#76645B]">{n.detail}</p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveTab(n.kind === "delivery" ? "invitations" : "orders")
                          }
                          className="text-[11px] font-semibold text-[#A66C72] hover:underline"
                        >
                          {n.kind === "delivery"
                            ? isSi
                              ? "ආරාධනා බලන්න"
                              : "View Invitations"
                            : isSi
                              ? "ඇණවුම් බලන්න"
                              : "View Orders"}
                        </button>
                        {!n.isRead && n.isDb && (
                          <button
                            type="button"
                            onClick={() => handleMarkNotificationsRead(n.id)}
                            className="text-[11px] font-semibold text-[#352923] underline"
                          >
                            {isSi ? "කියවූ ලෙස සලකුණු කරන්න" : "Mark as read"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="block text-[11px] text-[#76645B]">
                      {new Date(n.timestamp).toLocaleString()}
                    </span>
                    {!n.isRead && (
                      <span className="inline-block rounded-full bg-[#A66C72] text-[#FFFCF8] px-2 py-0.5 text-[10px] font-semibold">
                        Unread
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ACCOUNT SETTINGS */}
      {activeTab === "guests" && (
        <GuestAndPlanningPanel invitations={invitations} mode="guests" />
      )}

      {activeTab === "planning" && (
        <GuestAndPlanningPanel invitations={invitations} mode="planning" />
      )}

      {activeTab === "settings" && (
        <div className="max-w-xl">
          <form onSubmit={handleSaveProfile} className="luxury-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E7D8CB] pb-3">
              <UserCheck className="w-5 h-5 text-[#A66C72]" />
              <h2 className="font-serif-luxury text-2xl font-semibold">
                {isSi ? "පැතිකඩ සහ මනාපයන්" : "Profile & Account Preferences"}
              </h2>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                Email
              </label>
              <input
                type="email"
                disabled
                value={session.email}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#F6EDE5]/60 px-3.5 py-2.5 text-sm text-[#76645B]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                {isSi ? "සම්පූර්ණ නම" : "Full Name"}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                {isSi ? "දුරකථන / WhatsApp" : "Phone / WhatsApp"}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                {isSi ? "රට" : "Country"}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                {isSi ? "කැමති භාෂාව" : "Preferred Language"}
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2.5 text-sm"
              >
                <option value="en">English</option>
                <option value="si">Sinhala (සිංහල)</option>
              </select>
            </div>

            {profileSaved && (
              <p className="text-xs font-semibold text-emerald-700">
                {isSi ? "පැතිකඩ සාර්ථකව යාවත්කාලීන කරන ලදී!" : "Profile updated successfully!"}
              </p>
            )}
            {profileError && (
              <p className="text-xs font-semibold text-red-700">{profileError}</p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="touch-manipulation w-full py-2.5 rounded-full bg-[#352923] text-[#FFFCF8] text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{t.actions.saveChanges}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
