"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Edit3,
  ExternalLink,
  FileCheck2,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Package as PackageIcon,
  Palette,
  Plus,
  Search,
  Settings,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { InvitationEditor } from "@/components/admin/InvitationEditor";
import type {
  AuthSession,
  Category,
  Customer,
  Faq,
  Invitation,
  Language,
  Notification,
  Order,
  OrderStatus,
  OrderUpload,
  Package,
  Payment,
  PaymentStatus,
  Revision,
  RevisionStatus,
  Rsvp,
  Template,
  TemplateType,
} from "@/types/database";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Reviewing",
  "Awaiting Payment",
  "Paid",
  "Designing",
  "Revision Requested",
  "Approved",
  "Delivered",
  "Cancelled",
];

interface AdminDashboardClientProps {
  session?: AuthSession;
  adminPhone?: string;
  systemStatus: {
    databaseMode: string;
    supabaseConfigured: boolean;
    stripeConfigured: boolean;
    payhereConfigured: boolean;
    payhereSandbox: boolean;
  };
  categories: Category[];
  templates: Template[];
  packages: Package[];
  faqs: Faq[];
  settings: Record<string, Record<string, unknown>>;
  orders: Order[];
  customers: Customer[];
  uploads: OrderUpload[];
  invitations: Invitation[];
  rsvps: Rsvp[];
  payments: Payment[];
  revisions: Revision[];
  notifications: Notification[];
}

type AdminTab =
  | "overview"
  | "orders"
  | "editor"
  | "templates"
  | "customers"
  | "payments"
  | "pricing"
  | "revisions"
  | "rsvps"
  | "notifications"
  | "settings";

export function AdminDashboardClient(props: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Filters & Pagination
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orderCategoryFilter, setOrderCategoryFilter] = useState<string>("all");
  const [orderPage, setOrderPage] = useState(1);
  const ORDERS_PER_PAGE = 8;

  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [custNotesDraft, setCustNotesDraft] = useState("");

  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [revisionFilter, setRevisionFilter] = useState<string>("all");
  const [rsvpSearch, setRsvpSearch] = useState("");
  const [rsvpFilter, setRsvpFilter] = useState<string>("all");
  const [rsvpInvFilter, setRsvpInvFilter] = useState<string>("all");

  // Editor & Invitations
  const [selectedOrderForEditor, setSelectedOrderForEditor] = useState<Order | null>(null);
  const [editingInv, setEditingInv] = useState<Invitation | null>(null);
  const [copiedInvSlug, setCopiedInvSlug] = useState<string | null>(null);

  // Feedback
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Template Create & Edit
  const [newTplName, setNewTplName] = useState("");
  const [newTplNameSi, setNewTplNameSi] = useState("");
  const [newTplSlug, setNewTplSlug] = useState("");
  const [newTplType, setNewTplType] = useState<TemplateType>("birthday");
  const [newTplCatId, setNewTplCatId] = useState(props.categories[0]?.id || "");
  const [newTplCover, setNewTplCover] = useState("/images/hero-celebration.svg");
  const [newTplLkr, setNewTplLkr] = useState(5500);
  const [newTplUsd, setNewTplUsd] = useState(24);
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [editTplForm, setEditTplForm] = useState<{
    name_en: string;
    name_si: string;
    description_en: string;
    cover_image: string;
    price_lkr: number;
    price_usd: number;
  }>({
    name_en: "",
    name_si: "",
    description_en: "",
    cover_image: "",
    price_lkr: 5500,
    price_usd: 24,
  });

  // New Package Form
  const [newPkgName, setNewPkgName] = useState("");
  const [newPkgDesc, setNewPkgDesc] = useState("");
  const [newPkgLkr, setNewPkgLkr] = useState(7500);
  const [newPkgUsd, setNewPkgUsd] = useState(32);
  const [newPkgDiscount, setNewPkgDiscount] = useState(0);
  const [newPkgFeatures, setNewPkgFeatures] = useState(
    "Animated envelope, Custom music, RSVP tracker"
  );

  // Admin Profile & Website Settings
  const [adminFullName, setAdminFullName] = useState(props.session?.fullName || "Studio Admin");
  const [adminPhone, setAdminPhone] = useState(props.adminPhone || "");
  const [adminCountry, setAdminCountry] = useState(props.session?.country || "Sri Lanka");
  const [adminLang, setAdminLang] = useState<Language>(
    props.session?.preferredLanguage || "en"
  );
  const [loggingOut, setLoggingOut] = useState(false);

  const announcementObj = (props.settings.announcement_bar || {}) as {
    en?: string;
    si?: string;
    enabled?: boolean;
  };
  const heroObj = (props.settings.hero || {}) as Record<string, string>;
  const contactObj = (props.settings.contact || {}) as Record<string, string>;
  const bankObj = (props.settings.bank_details || {}) as Record<string, string>;
  const [annEn, setAnnEn] = useState(announcementObj.en || "");
  const [annSi, setAnnSi] = useState(announcementObj.si || "");
  const [heroEn, setHeroEn] = useState(heroObj.headline_en || "");
  const [heroSi, setHeroSi] = useState(heroObj.headline_si || "");
  const [contactEmail, setContactEmail] = useState(contactObj.email || "");
  const [contactWhatsapp, setContactWhatsapp] = useState(contactObj.whatsapp || "");
  const [bankName, setBankName] = useState(bankObj.bankName || "");
  const [bankBranch, setBankBranch] = useState(bankObj.branch || "");
  const [bankAccountName, setBankAccountName] = useState(bankObj.accountName || "");
  const [bankAccountNumber, setBankAccountNumber] = useState(bankObj.accountNumber || "");
  const [bankInstructions, setBankInstructions] = useState(bankObj.instructions || "");
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");
  const [newFaqQSi, setNewFaqQSi] = useState("");
  const [newFaqASi, setNewFaqASi] = useState("");

  const tplMap = useMemo(() => new Map(props.templates.map((t) => [t.id, t])), [props.templates]);
  const pkgMap = useMemo(() => new Map(props.packages.map((p) => [p.id, p])), [props.packages]);
  const invMap = useMemo(() => new Map(props.invitations.map((i) => [i.id, i])), [props.invitations]);
  const orderMap = useMemo(() => new Map(props.orders.map((o) => [o.id, o])), [props.orders]);

  const metrics = useMemo(() => {
    const totalCustomers = props.customers.length;
    const totalOrders = props.orders.length;
    const totalInvitations = props.invitations.length;
    const publishedInvitations = props.invitations.filter((i) => i.status === "published").length;
    const pendingOrders = props.orders.filter((o) =>
      ["Pending", "Reviewing", "Awaiting Payment"].includes(o.status)
    ).length;
    const paidOrders = props.orders.filter((o) => o.payment_status === "verified").length;
    const inProgressOrders = props.orders.filter((o) =>
      ["Paid", "Designing", "Revision Requested", "Approved"].includes(o.status)
    ).length;
    const completedOrders = props.orders.filter((o) => o.status === "Delivered").length;
    const revenueLkr = props.payments
      .filter((p) => p.status === "verified" && p.currency === "LKR")
      .reduce((sum, p) => sum + Number(p.amount), 0);
    const revenueUsd = props.payments
      .filter((p) => p.status === "verified" && p.currency === "USD")
      .reduce((sum, p) => sum + Number(p.amount), 0);
    const confirmedGuests = props.rsvps
      .filter((r) => r.attendance === "yes")
      .reduce((sum, r) => sum + r.attendee_count, 0);
    const unreadNotifications = props.notifications.filter((n) => !n.is_read).length;
    const pendingRevisions = props.revisions.filter(
      (r) => r.status === "pending" || r.status === "in_progress"
    ).length;

    // Chart data: Orders by Event Type
    const byEventType: Record<string, number> = {};
    for (const o of props.orders) {
      byEventType[o.event_type] = (byEventType[o.event_type] || 0) + 1;
    }

    return {
      totalCustomers,
      totalOrders,
      totalInvitations,
      publishedInvitations,
      pendingOrders,
      paidOrders,
      inProgressOrders,
      completedOrders,
      revenueLkr,
      revenueUsd,
      confirmedGuests,
      unreadNotifications,
      pendingRevisions,
      byEventType,
    };
  }, [props]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return props.orders.filter((o) => {
      const matchesStatus = orderStatusFilter === "all" || o.status === orderStatusFilter;
      const matchesCategory =
        orderCategoryFilter === "all" || o.event_type === orderCategoryFilter;
      const matchesQuery =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        o.event_person_name.toLowerCase().includes(q);
      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [props.orders, orderSearch, orderStatusFilter, orderCategoryFilter]);

  const totalOrderPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
  const pagedOrders = filteredOrders.slice(
    (orderPage - 1) * ORDERS_PER_PAGE,
    orderPage * ORDERS_PER_PAGE
  );

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return props.customers.filter(
      (c) =>
        !q ||
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [props.customers, customerSearch]);

  const filteredPayments = useMemo(() => {
    return props.payments.filter(
      (p) => paymentFilter === "all" || p.status === paymentFilter
    );
  }, [props.payments, paymentFilter]);

  const filteredRevisions = useMemo(() => {
    return props.revisions.filter(
      (r) => revisionFilter === "all" || r.status === revisionFilter
    );
  }, [props.revisions, revisionFilter]);

  const filteredRsvps = useMemo(() => {
    const q = rsvpSearch.trim().toLowerCase();
    return props.rsvps.filter((r) => {
      const matchesAtt = rsvpFilter === "all" || r.attendance === rsvpFilter;
      const matchesInv = rsvpInvFilter === "all" || r.invitation_id === rsvpInvFilter;
      const matchesQ =
        !q ||
        r.guest_name.toLowerCase().includes(q) ||
        (r.guest_email || "").toLowerCase().includes(q);
      return matchesAtt && matchesInv && matchesQ;
    });
  }, [props.rsvps, rsvpSearch, rsvpFilter, rsvpInvFilter]);

  const notify = (msg: string) => {
    setActionError(null);
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const notifyError = (msg: string) => {
    setActionFeedback(null);
    setActionError(msg);
    setTimeout(() => setActionError(null), 6000);
  };

  const handleCopyInvLink = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/i/${slug}`);
      setCopiedInvSlug(slug);
      setTimeout(() => setCopiedInvSlug(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShareInvLink = async (inv: Invitation) => {
    const url = `${window.location.origin}/i/${inv.slug}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: inv.title, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyInvLink(inv.slug);
  };

  const handleOrderUpdate = async (
    orderId: string,
    patch: { status?: OrderStatus; payment_status?: "verified"; internal_notes?: string }
  ) => {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to update order.");
        return;
      }
      notify("Order updated successfully.");
      router.refresh();
    } catch {
      notifyError("Network error while updating order.");
    } finally {
      setBusyId(null);
    }
  };

  const handlePaymentStatusUpdate = async (paymentId: string, status: PaymentStatus) => {
    setBusyId(paymentId);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Unable to update payment record.");
        return;
      }
      notify(`Payment marked as ${status}.`);
      router.refresh();
    } catch {
      notifyError("Network error updating payment.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRevisionAction = async (
    revId: string,
    status: RevisionStatus,
    adminResponse: string
  ) => {
    setBusyId(revId);
    try {
      const res = await fetch(`/api/admin/revisions/${revId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminResponse }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to update revision.");
        return;
      }
      notify(`Revision marked ${status}.`);
      router.refresh();
    } catch {
      notifyError("Network error while updating revision.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveCustomerNotes = async (customerId: string) => {
    setBusyId(customerId);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: custNotesDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to update customer.");
        return;
      }
      notify("Customer notes saved.");
      router.refresh();
    } catch {
      notifyError("Network error saving customer.");
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadTemplateCover = async (
    file: File,
    target: "create" | "edit"
  ) => {
    try {
      const fd = new FormData();
      fd.append("files", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      const uploadedUrl = data.uploads?.[0]?.fileUrl || data.url;
      if (!res.ok || !uploadedUrl) {
        notifyError(data.error || "Cover upload failed.");
        return;
      }
      if (target === "create") {
        setNewTplCover(uploadedUrl);
      } else {
        setEditTplForm((prev) => ({ ...prev, cover_image: uploadedUrl }));
      }
      notify("Cover image uploaded.");
    } catch {
      notifyError("Network error uploading cover image.");
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_id: newTplCatId,
          slug: newTplSlug || newTplName,
          name_en: newTplName,
          name_si: newTplNameSi || newTplName,
          description_en: "Bespoke animated invitation template.",
          description_si: "අලංකාර ඩිජිටල් ආරාධනා ආකෘතිය.",
          template_type: newTplType,
          cover_image: newTplCover || "/images/hero-celebration.svg",
          animation_style: "envelope-reveal",
          price_lkr: newTplLkr,
          price_usd: newTplUsd,
          is_featured: false,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to create template.");
        return;
      }
      setNewTplName("");
      setNewTplNameSi("");
      setNewTplSlug("");
      notify("Template created.");
      router.refresh();
    } catch {
      notifyError("Network error while creating template.");
    }
  };

  const handleSaveTemplateEdit = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/templates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editTplForm),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to update template.");
        return;
      }
      setEditingTplId(null);
      notify("Template updated.");
      router.refresh();
    } catch {
      notifyError("Network error updating template.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleTemplate = async (tpl: Template) => {
    try {
      const res = await fetch(`/api/admin/templates/${tpl.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !tpl.is_active }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to toggle template.");
        return;
      }
      notify(`Template ${tpl.is_active ? "disabled" : "enabled"}.`);
      router.refresh();
    } catch {
      notifyError("Network error while updating template.");
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/templates/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to delete template.");
        return;
      }
      notify("Template deleted.");
      router.refresh();
    } catch {
      notifyError("Network error while deleting template.");
    }
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const features = newPkgFeatures
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: newPkgName,
          name_en: newPkgName,
          name_si: newPkgName,
          description_en: newPkgDesc || "Curated luxury digital invitation suite.",
          description_si: newPkgDesc || "සුවිශේෂී ඩිජිටල් ආරාධනා පැකේජය.",
          features_en: features,
          features_si: features,
          price_lkr: newPkgLkr,
          price_usd: newPkgUsd,
          discount_percent: newPkgDiscount,
          is_popular: false,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Unable to create package.");
        return;
      }
      setNewPkgName("");
      setNewPkgDesc("");
      notify("Package created.");
      router.refresh();
    } catch {
      notifyError("Network error creating package.");
    }
  };

  const handlePackagePriceSave = async (
    pkgId: string,
    patch: { price_lkr: number; price_usd: number; discount_percent: number; is_active?: boolean }
  ) => {
    setBusyId(pkgId);
    try {
      const res = await fetch(`/api/admin/packages/${pkgId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to update package.");
        return;
      }
      notify("Package pricing updated.");
      router.refresh();
    } catch {
      notifyError("Network error while updating package.");
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickPublishOrder = async (orderId: string) => {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Unable to publish invitation.");
        return;
      }
      notify(`Invitation published live at /i/${data.invitation.slug} & delivered!`);
      router.refresh();
    } catch {
      notifyError("Network error while publishing invitation.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const responses = await Promise.all([
        fetch("/api/admin/content", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "setting",
            key: "announcement_bar",
            value: { en: annEn, si: annSi, enabled: true },
          }),
        }),
        fetch("/api/admin/content", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "setting",
            key: "hero",
            value: { ...heroObj, headline_en: heroEn, headline_si: heroSi },
          }),
        }),
        fetch("/api/admin/content", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "setting",
            key: "contact",
            value: { ...contactObj, email: contactEmail, whatsapp: contactWhatsapp },
          }),
        }),
        fetch("/api/admin/content", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "setting",
            key: "bank_details",
            value: {
              bankName,
              branch: bankBranch,
              accountName: bankAccountName,
              accountNumber: bankAccountNumber,
              instructions: bankInstructions,
            },
          }),
        }),
      ]);

      if (responses.some((r) => !r.ok)) {
        notifyError("One or more website settings failed to save.");
        return;
      }
      notify("Website content updated.");
      router.refresh();
    } catch {
      notifyError("Network error while saving settings.");
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: adminFullName,
          phone: adminPhone,
          country: adminCountry,
          preferredLanguage: adminLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Unable to update admin profile.");
        return;
      }
      notify("Administrator profile updated.");
      router.refresh();
    } catch {
      notifyError("Network error updating admin profile.");
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "faq",
          faq: {
            question_en: newFaqQ,
            question_si: newFaqQSi || newFaqQ,
            answer_en: newFaqA,
            answer_si: newFaqASi || newFaqA,
            is_active: true,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyError(data.error || "Failed to add FAQ.");
        return;
      }
      setNewFaqQ("");
      setNewFaqA("");
      setNewFaqQSi("");
      setNewFaqASi("");
      notify("FAQ added.");
      router.refresh();
    } catch {
      notifyError("Network error while adding FAQ.");
    }
  };

  const handleDeleteFaq = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/content?faqId=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notifyError("Failed to delete FAQ.");
        return;
      }
      notify("FAQ deleted.");
      router.refresh();
    } catch {
      notifyError("Network error while deleting FAQ.");
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      const res = await fetch("/api/admin/notifications", { method: "POST" });
      if (!res.ok) {
        notifyError("Failed to mark notifications as read.");
        return;
      }
      notify("Notifications marked as read.");
      router.refresh();
    } catch {
      notifyError("Network error while updating notifications.");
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

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: ShoppingBag, badge: metrics.pendingOrders || undefined },
    { id: "editor", label: "Invitations & Editor", icon: Wand2 },
    { id: "templates", label: "Templates", icon: Palette },
    { id: "customers", label: "Customers", icon: Users },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "pricing", label: "Packages & Pricing", icon: PackageIcon },
    { id: "revisions", label: "Revisions", icon: MessageSquare, badge: metrics.pendingRevisions || undefined },
    { id: "rsvps", label: "RSVPs", icon: CheckCircle2 },
    { id: "notifications", label: "Notifications", icon: Bell, badge: metrics.unreadNotifications || undefined },
    { id: "settings", label: "Admin Settings", icon: Settings },
  ];

  const selectTab = (next: AdminTab) => {
    setTab(next);
    setMobileNavOpen(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden flex items-center justify-between luxury-card rounded-2xl px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#A66C72]">
          {navItems.find((i) => i.id === tab)?.label}
        </span>
        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-1.5 text-xs font-semibold"
        >
          {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>Menu</span>
        </button>
      </div>

      {/* Left Sidebar Navigation */}
      <aside
        className={`lg:col-span-3 lg:sticky lg:top-24 luxury-card rounded-3xl p-4 space-y-1.5 ${
          mobileNavOpen ? "block" : "hidden lg:block"
        }`}
      >
        <p className="px-3 pt-1 pb-2 text-[10px] uppercase tracking-[0.22em] font-semibold text-[#76645B]">
          Studio Console
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className={`touch-manipulation w-full flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#352923] text-[#FFFCF8] shadow-sm"
                  : "text-[#352923] hover:bg-[#F6EDE5]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${active ? "text-[#C5A46D]" : "text-[#A66C72]"}`} />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? "bg-[#C5A46D] text-[#352923]" : "bg-[#A66C72] text-[#FFFCF8]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-[#E7D8CB]">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="touch-manipulation w-full flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-[#76645B] hover:bg-[#F6EDE5] hover:text-[#352923]"
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4 text-[#A66C72]" />
            )}
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:col-span-9 space-y-6 min-w-0">
        {actionFeedback && (
          <div className="rounded-2xl border border-[#C5A46D] bg-[#F6EDE5] px-4 py-3 text-sm text-[#352923]">
            {actionFeedback}
          </div>
        )}
        {actionError && (
          <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {actionError}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Primary KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">Total Orders</p>
                <p className="font-serif-luxury text-3xl font-semibold mt-1">
                  {metrics.totalOrders}
                </p>
                <p className="text-[11px] text-[#A66C72] mt-1">
                  {metrics.pendingOrders} pending • {metrics.inProgressOrders} active
                </p>
              </div>
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">Customers</p>
                <p className="font-serif-luxury text-3xl font-semibold mt-1">
                  {metrics.totalCustomers}
                </p>
                <p className="text-[11px] text-[#76645B] mt-1">Registered profiles</p>
              </div>
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">Invitations</p>
                <p className="font-serif-luxury text-3xl font-semibold text-[#A66C72] mt-1">
                  {metrics.totalInvitations}
                </p>
                <p className="text-[11px] text-[#76645B] mt-1">
                  {metrics.publishedInvitations} published live
                </p>
              </div>
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">
                  Verified Revenue
                </p>
                <p className="font-serif-luxury text-xl font-semibold text-[#352923] mt-1">
                  LKR {metrics.revenueLkr.toLocaleString("en-US")}
                </p>
                <p className="text-xs text-[#C5A46D] font-semibold">
                  USD {metrics.revenueUsd.toLocaleString("en-US")}
                </p>
              </div>
            </div>

            {/* Quick Access Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Manage Orders", target: "orders" as AdminTab, icon: ShoppingBag },
                { label: "Create Invitation", target: "editor" as AdminTab, icon: Wand2 },
                { label: "Verify Payments", target: "payments" as AdminTab, icon: CreditCard },
                { label: "Review Revisions", target: "revisions" as AdminTab, icon: MessageSquare },
              ].map((q) => {
                const Icon = q.icon;
                return (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => setTab(q.target)}
                    className="touch-manipulation luxury-card rounded-2xl p-4 text-left hover:border-[#C5A46D] transition-colors flex items-center gap-3"
                  >
                    <Icon className="w-5 h-5 text-[#A66C72] shrink-0" />
                    <span className="text-xs font-semibold text-[#352923]">{q.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Analytics Charts (Verified DB Records) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="luxury-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-luxury text-xl font-semibold flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#A66C72]" />
                    <span>Orders by Pipeline Stage</span>
                  </h3>
                  <span className="text-[11px] text-[#76645B]">{metrics.totalOrders} total</span>
                </div>
                <div className="space-y-3">
                  {[
                    { label: "Pending / Reviewing", count: metrics.pendingOrders, color: "#C5A46D" },
                    { label: "In Progress / Designing", count: metrics.inProgressOrders, color: "#C68F91" },
                    { label: "Delivered / Completed", count: metrics.completedOrders, color: "#A66C72" },
                  ].map((bar) => {
                    const pct =
                      metrics.totalOrders > 0
                        ? Math.round((bar.count / metrics.totalOrders) * 100)
                        : 0;
                    return (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#352923] font-medium">{bar.label}</span>
                          <span className="text-[#76645B] tabular-nums">
                            {bar.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-[#F6EDE5] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: bar.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="luxury-card rounded-3xl p-6 space-y-4">
                <h3 className="font-serif-luxury text-xl font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C5A46D]" />
                  <span>Orders by Event Category</span>
                </h3>
                {Object.keys(metrics.byEventType).length === 0 ? (
                  <p className="text-xs text-[#76645B]">No orders recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(metrics.byEventType).map(([evt, count]) => {
                      const pct =
                        metrics.totalOrders > 0
                          ? Math.round((count / metrics.totalOrders) * 100)
                          : 0;
                      return (
                        <div key={evt} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="capitalize font-medium text-[#352923]">{evt}</span>
                            <span className="text-[#76645B] tabular-nums">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F6EDE5] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#352923]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* System Configuration Status */}
            <div className="luxury-card rounded-3xl p-6 space-y-3">
              <h3 className="font-serif-luxury text-xl font-semibold">
                Platform Integration Status
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] p-3">
                  <span className="text-[#76645B] block">Database</span>
                  <strong className="text-[#352923]">
                    {props.systemStatus.supabaseConfigured
                      ? "Supabase PostgreSQL (Connected)"
                      : "Local JSON Store (Dev Mode)"}
                  </strong>
                </div>
                <div className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] p-3">
                  <span className="text-[#76645B] block">Stripe</span>
                  <strong className="text-[#352923]">
                    {props.systemStatus.stripeConfigured
                      ? "Configured"
                      : "Awaiting STRIPE_SECRET_KEY"}
                  </strong>
                </div>
                <div className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] p-3">
                  <span className="text-[#76645B] block">PayHere Sri Lanka</span>
                  <strong className="text-[#352923]">
                    {props.systemStatus.payhereConfigured
                      ? props.systemStatus.payhereSandbox
                        ? "Sandbox Ready"
                        : "Live Ready"
                      : "Awaiting PAYHERE Credentials"}
                  </strong>
                </div>
              </div>
            </div>

            {/* Recent Orders & Latest Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="luxury-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-luxury text-xl font-semibold">Recent Orders</h3>
                  <button
                    type="button"
                    onClick={() => setTab("orders")}
                    className="text-xs font-semibold text-[#A66C72] hover:underline"
                  >
                    View all
                  </button>
                </div>
                {props.orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between border-b border-[#E7D8CB]/60 pb-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#352923]">
                        {o.order_number} — {o.event_person_name}
                      </p>
                      <p className="text-[#76645B]">
                        {o.customer_name} • {o.currency} {o.total_amount.toLocaleString("en-US")}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F6EDE5] px-2.5 py-1 font-medium text-[#A66C72]">
                      {o.status}
                    </span>
                  </div>
                ))}
                {props.orders.length === 0 && (
                  <p className="text-xs text-[#76645B]">No orders yet.</p>
                )}
              </div>

              <div className="luxury-card rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-luxury text-xl font-semibold flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#A66C72]" />
                    <span>Latest Studio Notifications</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleMarkNotificationsRead}
                    className="text-xs underline text-[#A66C72]"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {props.notifications.slice(0, 6).map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl border p-3 text-xs ${
                        n.is_read
                          ? "border-[#E7D8CB] bg-[#FFFCF8]"
                          : "border-[#C5A46D] bg-[#F6EDE5]"
                      }`}
                    >
                      <p className="font-semibold text-[#352923]">{n.title_en}</p>
                      <p className="text-[#76645B]">{n.body_en}</p>
                    </div>
                  ))}
                  {props.notifications.length === 0 && (
                    <p className="text-xs text-[#76645B]">No notifications yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. ORDER MANAGEMENT */}
        {tab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[#76645B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => {
                    setOrderSearch(e.target.value);
                    setOrderPage(1);
                  }}
                  placeholder="Search order #, customer, email, or honoree..."
                  className="w-full rounded-full border border-[#E7D8CB] bg-[#FFFCF8] pl-10 pr-4 py-2 text-sm"
                />
              </div>
              <select
                value={orderCategoryFilter}
                onChange={(e) => {
                  setOrderCategoryFilter(e.target.value);
                  setOrderPage(1);
                }}
                className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-medium"
              >
                <option value="all">All Event Types</option>
                {props.categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name_en}
                  </option>
                ))}
              </select>
              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value);
                  setOrderPage(1);
                }}
                className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-medium"
              >
                <option value="all">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {pagedOrders.length === 0 ? (
              <div className="luxury-card rounded-3xl p-10 text-center text-sm text-[#76645B]">
                No orders match the current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {pagedOrders.map((order) => {
                  const orderUploads = props.uploads.filter((u) => u.order_id === order.id);
                  const orderRevs = props.revisions.filter((r) => r.order_id === order.id);
                  const linkedInv = order.invitation_id
                    ? invMap.get(order.invitation_id)
                    : undefined;
                  const selectedTpl = order.template_id
                    ? tplMap.get(order.template_id)
                    : undefined;
                  const selectedPkg = order.package_id
                    ? pkgMap.get(order.package_id)
                    : undefined;

                  return (
                    <div key={order.id} className="luxury-card rounded-3xl p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7D8CB] pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-widest text-[#A66C72]">
                              {order.order_number}
                            </span>
                            {selectedTpl && (
                              <span className="rounded-full bg-[#F6EDE5] px-2.5 py-0.5 text-[11px] font-medium">
                                {selectedTpl.name_en}
                              </span>
                            )}
                            {selectedPkg && (
                              <span className="rounded-full border border-[#C5A46D]/60 px-2.5 py-0.5 text-[11px] font-medium">
                                {selectedPkg.name_en}
                              </span>
                            )}
                          </div>
                          <h3 className="font-serif-luxury text-2xl font-semibold">
                            {order.event_person_name}
                            {order.partner_name ? ` & ${order.partner_name}` : ""}
                          </h3>
                          <p className="text-xs text-[#76645B]">
                            Customer: {order.customer_name} ({order.customer_email} •{" "}
                            {order.contact_number}) • {order.country}
                          </p>
                          <p className="text-xs text-[#76645B]">
                            Event: {order.event_type} • {order.event_date} {order.event_time} •{" "}
                            {order.event_venue}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Order status for ${order.order_number}`}
                            value={order.status}
                            disabled={busyId === order.id}
                            onChange={(e) =>
                              handleOrderUpdate(order.id, {
                                status: e.target.value as OrderStatus,
                              })
                            }
                            className="rounded-full border border-[#C5A46D] bg-[#FFFCF8] px-3.5 py-1.5 text-xs font-semibold"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          {order.payment_status !== "verified" ? (
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() =>
                                handleOrderUpdate(order.id, { payment_status: "verified" })
                              }
                              className="touch-manipulation rounded-full bg-[#352923] text-[#FFFCF8] px-3.5 py-1.5 text-xs font-semibold"
                            >
                              Verify Payment
                            </button>
                          ) : (
                            <span className="rounded-full bg-[#F6EDE5] border border-[#C5A46D] px-3 py-1 text-xs font-semibold text-[#A66C72]">
                              Payment Verified
                            </span>
                          )}

                          {!linkedInv && (
                            <button
                              type="button"
                              disabled={busyId === order.id}
                              onClick={() => handleQuickPublishOrder(order.id)}
                              className="touch-manipulation inline-flex items-center gap-1 rounded-full bg-[#C6537B] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#A83D65] shadow-sm disabled:opacity-60"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>
                                {busyId === order.id ? "Publishing..." : "Publish to Customer"}
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrderForEditor(order);
                              setEditingInv(linkedInv || null);
                              setTab("editor");
                            }}
                            className="touch-manipulation inline-flex items-center gap-1 rounded-full border border-[#C6A15B] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold text-[#30232A] hover:bg-[#F8E8ED]"
                          >
                            <Wand2 className="w-3.5 h-3.5 text-[#C6537B]" />
                            <span>
                              {linkedInv ? "Edit Invitation" : "Customize First"}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1.5">
                          <p className="font-semibold text-[#352923]">Invitation Message:</p>
                          <p className="text-[#76645B]">{order.invitation_message}</p>
                          {order.preferred_colors && (
                            <p className="text-[#76645B]">
                              Preferred Colors: <strong>{order.preferred_colors}</strong>
                            </p>
                          )}
                          {order.additional_instructions && (
                            <p className="text-[#76645B]">
                              Instructions: {order.additional_instructions}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <p className="font-semibold text-[#352923]">
                            Uploaded Photos ({orderUploads.length}):
                          </p>
                          {orderUploads.length > 0 ? (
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
                          ) : (
                            <p className="text-[#76645B]">No customer photos uploaded.</p>
                          )}

                          {linkedInv && (
                            <div className="pt-1 flex flex-wrap items-center gap-3">
                              <Link
                                href={`/i/${linkedInv.slug}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 text-[#A66C72] font-semibold underline"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>
                                  /i/{linkedInv.slug} ({linkedInv.status})
                                </span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleCopyInvLink(linkedInv.slug)}
                                className="inline-flex items-center gap-1 text-[#352923] font-semibold underline"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{copiedInvSlug === linkedInv.slug ? "Copied" : "Copy URL"}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Internal Notes */}
                      <div className="flex flex-wrap gap-2 items-center pt-1">
                        <input
                          type="text"
                          defaultValue={order.internal_notes || ""}
                          placeholder="Add internal studio note..."
                          onBlur={(e) => {
                            if (e.target.value !== (order.internal_notes || "")) {
                              handleOrderUpdate(order.id, {
                                internal_notes: e.target.value,
                              });
                            }
                          }}
                          className="flex-1 min-w-[220px] rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 text-xs"
                        />
                        <span className="text-[11px] text-[#76645B]">
                          Total: {order.currency} {Number(order.total_amount).toLocaleString("en-US")}
                        </span>
                      </div>

                      {/* Revisions */}
                      {orderRevs.length > 0 && (
                        <div className="rounded-2xl bg-[#FFFCF8] border border-[#E7D8CB] p-4 space-y-2">
                          <p className="text-xs font-semibold text-[#A66C72]">
                            Revision Requests ({orderRevs.length})
                          </p>
                          {orderRevs.map((rev) => (
                            <div
                              key={rev.id}
                              className="flex flex-wrap items-center justify-between gap-2 text-xs border-t border-[#E7D8CB]/60 pt-2"
                            >
                              <div>
                                <span className="font-semibold uppercase mr-2">[{rev.status}]</span>
                                <span>{rev.message}</span>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRevisionAction(
                                      rev.id,
                                      "approved",
                                      "Updated as requested."
                                    )
                                  }
                                  className="rounded-full bg-[#352923] text-[#FFFCF8] px-3 py-1 text-[11px]"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRevisionAction(
                                      rev.id,
                                      "rejected",
                                      "Please contact support for custom scope."
                                    )
                                  }
                                  className="rounded-full border border-[#E7D8CB] px-3 py-1 text-[11px]"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalOrderPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={orderPage <= 1}
                  onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                  className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-[#76645B]">
                  Page {orderPage} of {totalOrderPages}
                </span>
                <button
                  type="button"
                  disabled={orderPage >= totalOrderPages}
                  onClick={() => setOrderPage((p) => Math.min(totalOrderPages, p + 1))}
                  className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. INVITATION EDITOR & MANAGEMENT */}
        {tab === "editor" && (
          <div className="space-y-8">
            <div className="luxury-card rounded-3xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-luxury text-2xl font-semibold">
                    Customer Invitations ({props.invitations.filter((i) => !i.is_demo).length})
                  </h2>
                  <p className="text-xs text-[#76645B]">
                    Private invitations created for individual orders (hidden from public gallery &amp; Google).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderForEditor(null);
                    setEditingInv(null);
                  }}
                  className="rounded-full border border-[#C5A46D] px-4 py-1.5 text-xs font-semibold"
                >
                  + Blank Invitation
                </button>
              </div>
              {props.invitations.filter((i) => !i.is_demo).length === 0 ? (
                <p className="text-xs text-[#76645B] rounded-2xl border border-dashed border-[#E7D8CB] p-4">
                  No customer invitations published yet. Use &ldquo;Publish to Customer&rdquo; on an order in the Orders tab.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {props.invitations
                    .filter((inv) => !inv.is_demo)
                    .map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-2xl border border-[#E8A0B5] bg-[#FFF9F8] p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-semibold text-[#352923] block">{inv.title}</span>
                            <span className="text-[#76645B]">
                              /i/{inv.slug} • {inv.template_type}
                            </span>
                          </div>
                          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold bg-[#F8E8ED] text-[#8D3155] border border-[#E8A0B5]">
                            Private • {inv.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrderForEditor(null);
                              setEditingInv(inv);
                            }}
                            className="rounded-full bg-[#352923] text-[#FFFCF8] px-3 py-1 font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyInvLink(inv.slug)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E7D8CB] px-3 py-1 font-semibold hover:border-[#C5A46D]"
                          >
                            {copiedInvSlug === inv.slug ? (
                              <Check className="w-3 h-3 text-[#A66C72]" />
                            ) : (
                              <Copy className="w-3 h-3 text-[#C5A46D]" />
                            )}
                            <span>{copiedInvSlug === inv.slug ? "Copied" : "Copy"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareInvLink(inv)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E7D8CB] px-3 py-1 font-semibold hover:border-[#C5A46D]"
                          >
                            <Share2 className="w-3 h-3 text-[#A66C72]" />
                            <span>Share</span>
                          </button>
                          <Link
                            href={`/i/${inv.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-[#A66C72] font-semibold underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              <div className="pt-4 border-t border-[#E7D8CB] space-y-3">
                <div>
                  <h3 className="font-serif-luxury text-lg font-semibold text-[#352923]">
                    Public Demo Templates ({props.invitations.filter((i) => i.is_demo).length})
                  </h3>
                  <p className="text-xs text-[#76645B]">
                    Sample previews shown on the public website. Do not edit these for customer orders.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {props.invitations
                    .filter((inv) => inv.is_demo)
                    .map((inv) => (
                      <div
                        key={inv.id}
                        className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-semibold text-[#352923] block">{inv.title}</span>
                            <span className="text-[#76645B]">
                              /i/{inv.slug} • {inv.template_type}
                            </span>
                          </div>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                              inv.status === "published"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-[#F6EDE5] text-[#76645B]"
                            }`}
                          >
                            Demo • {inv.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrderForEditor(null);
                              setEditingInv(inv);
                            }}
                            className="rounded-full bg-[#352923] text-[#FFFCF8] px-3 py-1 font-semibold"
                          >
                            Edit Demo
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyInvLink(inv.slug)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E7D8CB] px-3 py-1 font-semibold hover:border-[#C5A46D]"
                          >
                            {copiedInvSlug === inv.slug ? (
                              <Check className="w-3 h-3 text-[#A66C72]" />
                            ) : (
                              <Copy className="w-3 h-3 text-[#C5A46D]" />
                            )}
                            <span>{copiedInvSlug === inv.slug ? "Copied" : "Copy"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareInvLink(inv)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E7D8CB] px-3 py-1 font-semibold hover:border-[#C5A46D]"
                          >
                            <Share2 className="w-3 h-3 text-[#A66C72]" />
                            <span>Share</span>
                          </button>
                          <Link
                            href={`/i/${inv.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-[#A66C72] font-semibold underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <InvitationEditor
              key={editingInv?.id || selectedOrderForEditor?.id || "blank"}
              templates={props.templates}
              invitations={props.invitations}
              initialOrder={selectedOrderForEditor}
              initialOrderUploads={
                selectedOrderForEditor
                  ? props.uploads.filter((u) => u.order_id === selectedOrderForEditor.id)
                  : []
              }
              initialInvitation={editingInv}
            />
          </div>
        )}

        {/* 4. TEMPLATE MANAGEMENT */}
        {tab === "templates" && (
          <div className="space-y-6">
            <form onSubmit={handleCreateTemplate} className="luxury-card rounded-3xl p-6 space-y-4">
              <h2 className="font-serif-luxury text-2xl font-semibold flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#A66C72]" />
                <span>Create New Template</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  value={newTplName}
                  onChange={(e) => setNewTplName(e.target.value)}
                  placeholder="Template Name (EN)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newTplNameSi}
                  onChange={(e) => setNewTplNameSi(e.target.value)}
                  placeholder="Template Name (SI)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newTplSlug}
                  onChange={(e) => setNewTplSlug(e.target.value)}
                  placeholder="Slug (auto if blank)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <select
                  value={newTplType}
                  onChange={(e) => setNewTplType(e.target.value as TemplateType)}
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                >
                  <option value="birthday">Birthday</option>
                  <option value="wedding">Wedding</option>
                  <option value="anniversary">Anniversary</option>
                  <option value="baby-shower">Baby Shower</option>
                  <option value="graduation">Graduation</option>
                  <option value="engagement">Engagement</option>
                  <option value="greeting-card">Greeting Card</option>
                </select>
                <select
                  value={newTplCatId}
                  onChange={(e) => setNewTplCatId(e.target.value)}
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                >
                  {props.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_en}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={newTplLkr}
                    onChange={(e) => setNewTplLkr(Number(e.target.value))}
                    placeholder="LKR"
                    className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={newTplUsd}
                    onChange={(e) => setNewTplUsd(Number(e.target.value))}
                    placeholder="USD"
                    className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={newTplCover}
                  onChange={(e) => setNewTplCover(e.target.value)}
                  placeholder="Cover image URL"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-xs"
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-semibold hover:border-[#C5A46D]">
                  <Upload className="w-3.5 h-3.5 text-[#A66C72]" />
                  <span>Upload Cover</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadTemplateCover(f, "create");
                    }}
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-2.5 text-xs font-semibold"
                >
                  Add Template
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {props.templates.map((tpl) => {
                const isEditing = editingTplId === tpl.id;
                return (
                  <div key={tpl.id} className="luxury-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={tpl.cover_image}
                          alt={tpl.name_en}
                          className="w-16 h-12 rounded-xl object-cover border border-[#E7D8CB] bg-[#F6EDE5]"
                        />
                        <div>
                          <p className="font-serif-luxury text-lg font-semibold">{tpl.name_en}</p>
                          <p className="text-xs text-[#76645B]">
                            {tpl.template_type} • LKR {tpl.price_lkr.toLocaleString("en-US")} / USD{" "}
                            {tpl.price_usd}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingTplId(null);
                            } else {
                              setEditingTplId(tpl.id);
                              setEditTplForm({
                                name_en: tpl.name_en,
                                name_si: tpl.name_si,
                                description_en: tpl.description_en,
                                cover_image: tpl.cover_image,
                                price_lkr: tpl.price_lkr,
                                price_usd: tpl.price_usd,
                              });
                            }
                          }}
                          className="p-2 rounded-full border border-[#E7D8CB] text-[#352923] hover:border-[#C5A46D]"
                          aria-label={`Edit ${tpl.name_en}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleTemplate(tpl)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            tpl.is_active
                              ? "bg-[#F6EDE5] text-[#A66C72] border border-[#C5A46D]"
                              : "bg-[#352923] text-[#FFFCF8]"
                          }`}
                        >
                          {tpl.is_active ? "Active" : "Disabled"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTemplate(tpl.id)}
                          className="p-2 rounded-full text-red-700 hover:bg-red-50"
                          aria-label={`Delete ${tpl.name_en}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="pt-3 border-t border-[#E7D8CB] space-y-2.5 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editTplForm.name_en}
                            onChange={(e) =>
                              setEditTplForm((p) => ({ ...p, name_en: e.target.value }))
                            }
                            placeholder="Name (EN)"
                            className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                          />
                          <input
                            type="text"
                            value={editTplForm.name_si}
                            onChange={(e) =>
                              setEditTplForm((p) => ({ ...p, name_si: e.target.value }))
                            }
                            placeholder="Name (SI)"
                            className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                          />
                        </div>
                        <input
                          type="text"
                          value={editTplForm.description_en}
                          onChange={(e) =>
                            setEditTplForm((p) => ({ ...p, description_en: e.target.value }))
                          }
                          placeholder="Description (EN)"
                          className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={editTplForm.price_lkr}
                            onChange={(e) =>
                              setEditTplForm((p) => ({ ...p, price_lkr: Number(e.target.value) }))
                            }
                            placeholder="Price LKR"
                            className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                          />
                          <input
                            type="number"
                            value={editTplForm.price_usd}
                            onChange={(e) =>
                              setEditTplForm((p) => ({ ...p, price_usd: Number(e.target.value) }))
                            }
                            placeholder="Price USD"
                            className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={editTplForm.cover_image}
                            onChange={(e) =>
                              setEditTplForm((p) => ({ ...p, cover_image: e.target.value }))
                            }
                            placeholder="Cover image URL"
                            className="flex-1 rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                          />
                          <label className="cursor-pointer rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5 font-semibold">
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadTemplateCover(f, "edit");
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            disabled={busyId === tpl.id}
                            onClick={() => handleSaveTemplateEdit(tpl.id)}
                            className="rounded-full bg-[#352923] text-[#FFFCF8] px-4 py-1.5 font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. CUSTOMER MANAGEMENT */}
        {tab === "customers" && (
          <div className="space-y-6">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[#76645B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customers by name, email, phone, or country..."
                className="w-full rounded-full border border-[#E7D8CB] bg-[#FFFCF8] pl-10 pr-4 py-2 text-sm"
              />
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="luxury-card rounded-3xl p-8 text-center text-sm text-[#76645B]">
                No customers found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCustomers.map((c) => {
                  const custOrders = props.orders.filter(
                    (o) =>
                      o.customer_id === c.id ||
                      o.customer_email.toLowerCase() === c.email.toLowerCase()
                  );
                  const custInvitations = props.invitations.filter(
                    (inv) =>
                      inv.customer_id === c.id ||
                      custOrders.some((o) => o.invitation_id === inv.id)
                  );
                  const isOpen = selectedCustomerId === c.id;

                  return (
                    <div key={c.id} className="luxury-card rounded-3xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif-luxury text-xl font-semibold text-[#352923]">
                            {c.full_name}
                          </h3>
                          <p className="text-xs text-[#76645B]">
                            {c.email} {c.phone ? `• ${c.phone}` : ""} • {c.country} (
                            {c.preferred_language.toUpperCase()})
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-[#F6EDE5] px-3 py-1 text-xs font-semibold text-[#A66C72]">
                            {custOrders.length} orders • {custInvitations.length} invitations
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCustomerId(isOpen ? null : c.id);
                              setCustNotesDraft(c.notes || "");
                            }}
                            className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-1.5 text-xs font-semibold"
                          >
                            {isOpen ? "Close" : "View Profile & History"}
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="pt-3 border-t border-[#E7D8CB] space-y-3 text-xs">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="font-semibold text-[#352923] mb-1">Order History</p>
                              {custOrders.length === 0 ? (
                                <p className="text-[#76645B]">No orders yet.</p>
                              ) : (
                                custOrders.map((o) => (
                                  <p key={o.id} className="text-[#76645B]">
                                    • {o.order_number} ({o.event_type}) — {o.status}
                                  </p>
                                ))
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-[#352923] mb-1">
                                Delivered Invitations
                              </p>
                              {custInvitations.length === 0 ? (
                                <p className="text-[#76645B]">No invitations yet.</p>
                              ) : (
                                custInvitations.map((inv) => (
                                  <Link
                                    key={inv.id}
                                    href={`/i/${inv.slug}`}
                                    target="_blank"
                                    className="block text-[#A66C72] underline"
                                  >
                                    /i/{inv.slug} ({inv.status})
                                  </Link>
                                ))
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 items-center">
                            <input
                              type="text"
                              value={custNotesDraft}
                              onChange={(e) => setCustNotesDraft(e.target.value)}
                              placeholder="Customer account notes..."
                              className="flex-1 min-w-[220px] rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1.5"
                            />
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => handleSaveCustomerNotes(c.id)}
                              className="rounded-full bg-[#352923] text-[#FFFCF8] px-4 py-1.5 font-semibold"
                            >
                              Save Notes
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 6. PAYMENT MANAGEMENT */}
        {tab === "payments" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">Verified LKR</p>
                <p className="font-serif-luxury text-2xl font-semibold text-[#352923]">
                  LKR {metrics.revenueLkr.toLocaleString("en-US")}
                </p>
              </div>
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">Verified USD</p>
                <p className="font-serif-luxury text-2xl font-semibold text-[#C5A46D]">
                  USD {metrics.revenueUsd.toLocaleString("en-US")}
                </p>
              </div>
              <div className="luxury-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#76645B]">Total Records</p>
                <p className="font-serif-luxury text-2xl font-semibold text-[#A66C72]">
                  {props.payments.length}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {["all", "verified", "pending", "failed", "refunded"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPaymentFilter(st)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                    paymentFilter === st
                      ? "bg-[#352923] text-[#FFFCF8]"
                      : "border border-[#E7D8CB] bg-[#FFFCF8] text-[#352923]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="luxury-card rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F6EDE5] text-[#76645B] uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Reference</th>
                      <th className="p-4">Order</th>
                      <th className="p-4">Gateway</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((p) => {
                      const ord = orderMap.get(p.order_id);
                      return (
                        <tr key={p.id} className="border-t border-[#E7D8CB]/60">
                          <td className="p-4 font-mono text-[11px]">{p.transaction_reference}</td>
                          <td className="p-4 font-semibold">
                            {ord ? `${ord.order_number} (${ord.customer_name})` : p.order_id}
                          </td>
                          <td className="p-4 uppercase">{p.gateway}</td>
                          <td className="p-4 font-semibold">
                            {p.currency} {Number(p.amount).toLocaleString("en-US")}
                          </td>
                          <td className="p-4 capitalize">{p.status}</td>
                          <td className="p-4">
                            <select
                              aria-label={`Payment status for ${p.transaction_reference}`}
                              value={p.status}
                              disabled={busyId === p.id}
                              onChange={(e) =>
                                handlePaymentStatusUpdate(p.id, e.target.value as PaymentStatus)
                              }
                              className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-1 text-xs font-semibold"
                            >
                              <option value="pending">Pending</option>
                              <option value="verified">Verified</option>
                              <option value="failed">Failed</option>
                              <option value="refunded">Refunded</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredPayments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-[#76645B]">
                          No payment records match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 7. PACKAGES & PRICING */}
        {tab === "pricing" && (
          <div className="space-y-6">
            <form onSubmit={handleCreatePackage} className="luxury-card rounded-3xl p-6 space-y-4">
              <h2 className="font-serif-luxury text-2xl font-semibold flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#A66C72]" />
                <span>Create Service Package</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newPkgName}
                  onChange={(e) => setNewPkgName(e.target.value)}
                  placeholder="Package Name (e.g. Diamond Suite)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="number"
                  value={newPkgLkr}
                  onChange={(e) => setNewPkgLkr(Number(e.target.value))}
                  placeholder="Price LKR"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="number"
                  value={newPkgUsd}
                  onChange={(e) => setNewPkgUsd(Number(e.target.value))}
                  placeholder="Price USD"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={newPkgDiscount}
                  onChange={(e) => setNewPkgDiscount(Number(e.target.value))}
                  placeholder="Discount %"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={newPkgDesc}
                onChange={(e) => setNewPkgDesc(e.target.value)}
                placeholder="Short description..."
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={newPkgFeatures}
                onChange={(e) => setNewPkgFeatures(e.target.value)}
                placeholder="Comma-separated features..."
                className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-2.5 text-xs font-semibold"
              >
                Create Package
              </button>
            </form>

            <div className="luxury-card rounded-3xl p-6 space-y-4">
              <h2 className="font-serif-luxury text-2xl font-semibold">
                Existing Packages &amp; Pricing (LKR / USD)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {props.packages.map((pkg) => (
                  <PackagePriceCard
                    key={pkg.id}
                    pkg={pkg}
                    onSave={(patch) => handlePackagePriceSave(pkg.id, patch)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. REVISION MANAGEMENT */}
        {tab === "revisions" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {["all", "pending", "in_progress", "approved", "rejected"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setRevisionFilter(st)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                    revisionFilter === st
                      ? "bg-[#352923] text-[#FFFCF8]"
                      : "border border-[#E7D8CB] bg-[#FFFCF8] text-[#352923]"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ))}
            </div>

            {filteredRevisions.length === 0 ? (
              <div className="luxury-card rounded-3xl p-8 text-center text-sm text-[#76645B]">
                No revision requests match this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRevisions.map((rev) => {
                  const ord = orderMap.get(rev.order_id);
                  return (
                    <RevisionQueueCard
                      key={rev.id}
                      rev={rev}
                      orderNumber={ord?.order_number}
                      customerName={ord?.customer_name}
                      busy={busyId === rev.id}
                      onUpdate={handleRevisionAction}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 9. RSVP MANAGEMENT */}
        {tab === "rsvps" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={rsvpSearch}
                  onChange={(e) => setRsvpSearch(e.target.value)}
                  placeholder="Search guest name or email..."
                  className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-sm"
                />
                <select
                  value={rsvpFilter}
                  onChange={(e) => setRsvpFilter(e.target.value)}
                  className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-medium"
                >
                  <option value="all">All Attendance</option>
                  <option value="yes">Yes</option>
                  <option value="maybe">Maybe</option>
                  <option value="no">No</option>
                </select>
                <select
                  value={rsvpInvFilter}
                  onChange={(e) => setRsvpInvFilter(e.target.value)}
                  className="rounded-full border border-[#E7D8CB] bg-[#FFFCF8] px-4 py-2 text-xs font-medium"
                >
                  <option value="all">All Invitations</option>
                  {props.invitations.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.title}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-semibold text-[#A66C72]">
                  Confirmed Guests: {metrics.confirmedGuests}
                </span>
              </div>

              <a
                href="/api/admin/rsvps/export"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#352923] text-[#FFFCF8] px-4 py-2 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </a>
            </div>

            <div className="luxury-card rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F6EDE5] text-[#76645B] uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Guest Name</th>
                      <th className="p-4">Invitation</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Attendance</th>
                      <th className="p-4">Guests</th>
                      <th className="p-4">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRsvps.map((r) => {
                      const inv = invMap.get(r.invitation_id);
                      return (
                        <tr key={r.id} className="border-t border-[#E7D8CB]/60">
                          <td className="p-4 font-semibold">{r.guest_name}</td>
                          <td className="p-4 text-[#76645B]">{inv?.title || r.invitation_id}</td>
                          <td className="p-4 text-[#76645B]">{r.guest_email || "—"}</td>
                          <td className="p-4 uppercase font-semibold text-[#A66C72]">
                            {r.attendance}
                          </td>
                          <td className="p-4">{r.attendee_count}</td>
                          <td className="p-4 text-[#76645B]">{r.message || "—"}</td>
                        </tr>
                      );
                    })}
                    {filteredRsvps.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-[#76645B]">
                          No RSVP responses match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 10. NOTIFICATIONS */}
        {tab === "notifications" && (
          <div className="luxury-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E7D8CB] pb-3">
              <h2 className="font-serif-luxury text-2xl font-semibold flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#A66C72]" />
                <span>Studio Notifications ({props.notifications.length})</span>
              </h2>
              <button
                type="button"
                onClick={handleMarkNotificationsRead}
                className="rounded-full bg-[#352923] text-[#FFFCF8] px-4 py-1.5 text-xs font-semibold"
              >
                Mark All Read
              </button>
            </div>
            {props.notifications.length === 0 ? (
              <p className="text-sm text-[#76645B]">No notifications yet.</p>
            ) : (
              <div className="space-y-3">
                {props.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-2xl border p-4 text-xs flex flex-wrap items-start justify-between gap-2 ${
                      n.is_read
                        ? "border-[#E7D8CB] bg-[#FFFCF8]"
                        : "border-[#C5A46D] bg-[#F6EDE5]"
                    }`}
                  >
                    <div>
                      <span className="font-semibold text-[#352923] block text-sm">
                        {n.title_en}
                      </span>
                      <span className="text-[#76645B]">{n.body_en}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#A66C72]">
                      {n.is_read ? "Read" : "Unread"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 11. ADMIN SETTINGS & WEBSITE CONTENT */}
        {tab === "settings" && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveAdminProfile}
              className="luxury-card rounded-3xl p-6 space-y-4"
            >
              <h2 className="font-serif-luxury text-2xl font-semibold">
                Administrator Profile
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={adminFullName}
                  onChange={(e) => setAdminFullName(e.target.value)}
                  placeholder="Administrator Name"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={adminCountry}
                  onChange={(e) => setAdminCountry(e.target.value)}
                  placeholder="Country"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <select
                  value={adminLang}
                  onChange={(e) => setAdminLang(e.target.value as Language)}
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                >
                  <option value="en">English</option>
                  <option value="si">Sinhala (සිංහල)</option>
                </select>
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-2.5 text-xs font-semibold"
              >
                Save Admin Profile
              </button>
            </form>

            <form
              onSubmit={handleSaveSettings}
              className="luxury-card rounded-3xl p-6 space-y-4"
            >
              <h2 className="font-serif-luxury text-2xl font-semibold flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-[#A66C72]" />
                <span>Website &amp; Business Settings</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    Announcement Bar (EN)
                  </label>
                  <input
                    type="text"
                    value={annEn}
                    onChange={(e) => setAnnEn(e.target.value)}
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    Announcement Bar (SI)
                  </label>
                  <input
                    type="text"
                    value={annSi}
                    onChange={(e) => setAnnSi(e.target.value)}
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    Hero Headline (EN)
                  </label>
                  <input
                    type="text"
                    value={heroEn}
                    onChange={(e) => setHeroEn(e.target.value)}
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    Hero Headline (SI)
                  </label>
                  <input
                    type="text"
                    value={heroSi}
                    onChange={(e) => setHeroSi(e.target.value)}
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={contactWhatsapp}
                    onChange={(e) => setContactWhatsapp(e.target.value)}
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7D8CB] space-y-3">
                <h3 className="font-serif-luxury text-lg font-semibold text-[#8D3155]">
                  Bank Transfer Account Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. Commercial Bank"
                      className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                      Branch
                    </label>
                    <input
                      type="text"
                      value={bankBranch}
                      onChange={(e) => setBankBranch(e.target.value)}
                      placeholder="e.g. Colombo Main Branch"
                      className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                      Account Name
                    </label>
                    <input
                      type="text"
                      value={bankAccountName}
                      onChange={(e) => setBankAccountName(e.target.value)}
                      placeholder="e.g. Moments & Magic Studio"
                      className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={bankAccountNumber}
                      onChange={(e) => setBankAccountNumber(e.target.value)}
                      placeholder="e.g. 8001 2345 6789"
                      className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#76645B] mb-1">
                    Transfer Instructions
                  </label>
                  <input
                    type="text"
                    value={bankInstructions}
                    onChange={(e) => setBankInstructions(e.target.value)}
                    placeholder="e.g. Include Order Reference and send slip on WhatsApp"
                    className="w-full rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#352923] text-[#FFFCF8] px-6 py-2.5 text-xs font-semibold"
              >
                Save Website Settings
              </button>
            </form>

            {/* FAQs Management */}
            <div className="luxury-card rounded-3xl p-6 space-y-4">
              <h2 className="font-serif-luxury text-2xl font-semibold">Manage FAQs</h2>
              <form onSubmit={handleAddFaq} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newFaqQ}
                  onChange={(e) => setNewFaqQ(e.target.value)}
                  placeholder="Question (English)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newFaqQSi}
                  onChange={(e) => setNewFaqQSi(e.target.value)}
                  placeholder="Question (Sinhala - optional)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newFaqA}
                  onChange={(e) => setNewFaqA(e.target.value)}
                  placeholder="Answer (English)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newFaqASi}
                  onChange={(e) => setNewFaqASi(e.target.value)}
                  placeholder="Answer (Sinhala - optional)"
                  className="rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="md:col-span-2 w-fit rounded-full bg-[#A66C72] text-[#FFFCF8] px-6 py-2 text-xs font-semibold"
                >
                  Add FAQ
                </button>
              </form>

              <div className="space-y-2 pt-2">
                {props.faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#352923]">{faq.question_en}</p>
                      <p className="text-[#76645B]">{faq.answer_en}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFaq(faq.id)}
                      className="text-red-700 hover:underline shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PackagePriceCard({
  pkg,
  onSave,
}: {
  pkg: Package;
  onSave: (patch: {
    price_lkr: number;
    price_usd: number;
    discount_percent: number;
    is_active: boolean;
  }) => void;
}) {
  const [lkr, setLkr] = useState(pkg.price_lkr);
  const [usd, setUsd] = useState(pkg.price_usd);
  const [discount, setDiscount] = useState(pkg.discount_percent);
  const [isActive, setIsActive] = useState(pkg.is_active);

  return (
    <div className="rounded-2xl border border-[#E7D8CB] bg-[#FFFCF8] p-4 space-y-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="font-serif-luxury text-lg font-semibold text-[#352923]">{pkg.name_en}</p>
        <button
          type="button"
          onClick={() => setIsActive((a) => !a)}
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
            isActive ? "bg-emerald-50 text-emerald-800" : "bg-[#F6EDE5] text-[#76645B]"
          }`}
        >
          {isActive ? "Active" : "Disabled"}
        </button>
      </div>
      <div>
        <label className="text-[#76645B] block mb-1">Price (LKR)</label>
        <input
          type="number"
          value={lkr}
          onChange={(e) => setLkr(Number(e.target.value))}
          className="w-full rounded-lg border border-[#E7D8CB] px-3 py-1.5"
        />
      </div>
      <div>
        <label className="text-[#76645B] block mb-1">Price (USD)</label>
        <input
          type="number"
          value={usd}
          onChange={(e) => setUsd(Number(e.target.value))}
          className="w-full rounded-lg border border-[#E7D8CB] px-3 py-1.5"
        />
      </div>
      <div>
        <label className="text-[#76645B] block mb-1">Promo Discount (%)</label>
        <input
          type="number"
          min={0}
          max={90}
          value={discount}
          onChange={(e) => setDiscount(Number(e.target.value))}
          className="w-full rounded-lg border border-[#E7D8CB] px-3 py-1.5"
        />
      </div>
      <button
        type="button"
        onClick={() =>
          onSave({
            price_lkr: lkr,
            price_usd: usd,
            discount_percent: discount,
            is_active: isActive,
          })
        }
        className="w-full rounded-full bg-[#352923] text-[#FFFCF8] py-2 font-semibold"
      >
        Update Package
      </button>
    </div>
  );
}

function RevisionQueueCard({
  rev,
  orderNumber,
  customerName,
  busy,
  onUpdate,
}: {
  rev: Revision;
  orderNumber?: string;
  customerName?: string;
  busy: boolean;
  onUpdate: (revId: string, status: RevisionStatus, adminResponse: string) => void;
}) {
  const [response, setResponse] = useState(rev.admin_response || "");

  return (
    <div className="luxury-card rounded-3xl p-5 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-semibold text-[#A66C72] uppercase mr-2">
            {orderNumber || rev.order_id}
          </span>
          {customerName && <span className="text-[#76645B]">({customerName})</span>}
        </div>
        <span className="rounded-full bg-[#F6EDE5] px-3 py-1 font-semibold uppercase text-[#352923]">
          {rev.status.replace("_", " ")}
        </span>
      </div>
      <p className="text-sm text-[#352923]">{rev.message}</p>
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="text"
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          placeholder="Administrator response..."
          className="flex-1 min-w-[220px] rounded-xl border border-[#E7D8CB] bg-[#FFFCF8] px-3 py-2"
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => onUpdate(rev.id, "in_progress", response)}
          className="rounded-full border border-[#C5A46D] px-3.5 py-1.5 font-semibold"
        >
          In Progress
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onUpdate(rev.id, "approved", response || "Approved and updated.")}
          className="rounded-full bg-[#352923] text-[#FFFCF8] px-3.5 py-1.5 font-semibold"
        >
          Approve
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onUpdate(rev.id, "rejected", response || "Unable to accommodate.")}
          className="rounded-full border border-[#E7D8CB] px-3.5 py-1.5 font-semibold text-red-700"
        >
          Reject
        </button>
      </div>
    </div>
  );
}
