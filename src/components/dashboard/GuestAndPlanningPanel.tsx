"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  Loader2,
  MessageCircle,
  Plus,
  Square,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import type { Invitation } from "@/types/database";

interface GuestRecord {
  id: string;
  full_name: string;
  category: "Family" | "Friends" | "VIP" | "Colleagues" | "Other";
  phone: string | null;
  table_assignment: string | null;
  invitation_id: string | null;
  personal_code: string;
}

interface PlanningItem {
  id: string;
  item_type: "checklist" | "budget" | "vendor";
  title: string;
  category: string | null;
  is_completed: boolean;
  estimated_amount: number;
  actual_amount: number;
  vendor_contact: string | null;
  due_date: string | null;
}

export function GuestAndPlanningPanel({
  invitations,
  mode,
}: {
  invitations: Invitation[];
  mode: "guests" | "planning";
}) {
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [items, setItems] = useState<PlanningItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Guest Form
  const [guestName, setGuestName] = useState("");
  const [guestCategory, setGuestCategory] = useState<GuestRecord["category"]>("Family");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestTable, setGuestTable] = useState("");
  const [guestFilter, setGuestFilter] = useState("All");
  const [submitting, setSubmitting] = useState(false);

  // Planning Form
  const [itemType, setItemType] = useState<PlanningItem["item_type"]>("checklist");
  const [itemTitle, setItemTitle] = useState("");
  const [itemAmount, setItemAmount] = useState("");
  const [itemContact, setItemContact] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          mode === "guests" ? "/api/customer/guests" : "/api/customer/planning"
        );
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || "Failed to load data.");
        } else {
          setMigrationRequired(Boolean(data.migrationRequired));
          if (mode === "guests") setGuests(data.guests || []);
          else setItems(data.items || []);
        }
      } catch {
        if (active) setError("Network error while loading records.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [mode]);

  const defaultInviteSlug = invitations.find((i) => i.status === "published")?.slug || invitations[0]?.slug;

  const getPersonalUrl = (guest: GuestRecord) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const slug = invitations.find((i) => i.id === guest.invitation_id)?.slug || defaultInviteSlug;
    if (!slug) return "";
    return `${origin}/i/${slug}?guest=${encodeURIComponent(guest.full_name)}`;
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/customer/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: guestName.trim(),
          category: guestCategory,
          phone: guestPhone.trim() || null,
          table_assignment: guestTable.trim() || null,
          invitation_id: invitations[0]?.id || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not add guest.");
      } else {
        setGuests((prev) => [data.guest, ...prev]);
        setGuestName("");
        setGuestPhone("");
        setGuestTable("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGuest = async (id: string) => {
    const res = await fetch(`/api/customer/guests?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setGuests((prev) => prev.filter((g) => g.id !== id));
  };

  const handleExportCsv = () => {
    const header = ["Name", "Category", "Phone", "Table", "Invitation URL"];
    const rows = guests.map((g) => [
      `"${g.full_name.replace(/"/g, '""')}"`,
      g.category,
      `"${(g.phone || "").replace(/"/g, '""')}"`,
      `"${(g.table_assignment || "").replace(/"/g, '""')}"`,
      `"${getPersonalUrl(g)}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "moments-magic-guests.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddPlanningItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/customer/planning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_type: itemType,
          title: itemTitle.trim(),
          estimated_amount: itemType === "budget" ? Number(itemAmount || 0) : 0,
          vendor_contact: itemType === "vendor" ? itemContact.trim() || null : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save item.");
      } else {
        setItems((prev) => [data.item, ...prev]);
        setItemTitle("");
        setItemAmount("");
        setItemContact("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleItem = async (item: PlanningItem) => {
    const res = await fetch("/api/customer/planning", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, is_completed: !item.is_completed }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => prev.map((x) => (x.id === item.id ? data.item : x)));
    }
  };

  const handleDeleteItem = async (id: string) => {
    const res = await fetch(`/api/customer/planning?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const filteredGuests = useMemo(
    () => (guestFilter === "All" ? guests : guests.filter((g) => g.category === guestFilter)),
    [guests, guestFilter]
  );

  const totalBudget = useMemo(
    () =>
      items
        .filter((i) => i.item_type === "budget")
        .reduce((acc, i) => acc + Number(i.estimated_amount || 0), 0),
    [items]
  );

  if (loading) {
    return (
      <div className="luxury-card rounded-3xl p-10 flex items-center justify-center gap-2 text-sm text-[#77716C]">
        <Loader2 className="w-4 h-4 animate-spin text-[#17345F]" />
        <span>Loading {mode === "guests" ? "guest list" : "planning tools"}...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {migrationRequired && (
        <div className="rounded-2xl border border-[#C5A15D] bg-[#FFF8EF] p-4 text-sm text-[#17345F]">
          Run <code>supabase/migrations/0003_guest_planning_tools.sql</code> in your Supabase SQL
          Editor to enable persistent Guest Management &amp; Planning Tools.
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-[#EAC6C2] bg-[#FAF0EE] p-4 text-sm text-[#17345F]">
          {error}
        </div>
      )}

      {mode === "guests" ? (
        <div className="luxury-card rounded-3xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-luxury text-2xl font-semibold text-[#17345F] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#C5A15D]" />
                Guest List &amp; WhatsApp Sharing
              </h2>
              <p className="text-xs text-[#77716C] mt-1">
                Create personalized invitation links and send directly to guests via WhatsApp.
              </p>
            </div>
            {guests.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="mm-btn-gold-outline rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#C5A15D]" />
                Export CSV
              </button>
            )}
          </div>

          <form onSubmit={handleAddGuest} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Guest Name *"
              required
              className="sm:col-span-2 rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3.5 py-2 text-sm text-[#263653]"
            />
            <select
              value={guestCategory}
              onChange={(e) => setGuestCategory(e.target.value as GuestRecord["category"])}
              className="rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3 py-2 text-sm text-[#263653]"
            >
              <option value="Family">Family</option>
              <option value="Friends">Friends</option>
              <option value="VIP">VIP</option>
              <option value="Colleagues">Colleagues</option>
              <option value="Other">Other</option>
            </select>
            <input
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="WhatsApp (+94...)"
              className="rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3 py-2 text-sm text-[#263653]"
            />
            <button
              type="submit"
              disabled={submitting || migrationRequired}
              className="mm-btn-navy rounded-xl px-4 py-2 text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Plus className="w-4 h-4 text-[#C5A15D]" />
              Add Guest
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {["All", "Family", "Friends", "VIP", "Colleagues", "Other"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGuestFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  guestFilter === cat
                    ? "bg-[#17345F] text-[#FFF8EF]"
                    : "border border-[#EADEC9] bg-[#FFF8EF] text-[#77716C] hover:text-[#17345F]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredGuests.length === 0 ? (
            <p className="text-sm text-[#77716C] text-center py-8">
              No guests added yet. Add your first guest above to generate a personalized link.
            </p>
          ) : (
            <div className="divide-y divide-[#EADEC9]">
              {filteredGuests.map((guest) => {
                const url = getPersonalUrl(guest);
                const waText = encodeURIComponent(
                  `Dear ${guest.full_name}, you are warmly invited! Open your personalized digital invitation here: ${url}`
                );
                const cleanPhone = (guest.phone || "").replace(/[^\d]/g, "");
                const waHref = cleanPhone
                  ? `https://wa.me/${cleanPhone}?text=${waText}`
                  : `https://wa.me/?text=${waText}`;

                return (
                  <div
                    key={guest.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#17345F]">{guest.full_name}</p>
                      <p className="text-xs text-[#77716C]">
                        {guest.category}
                        {guest.phone ? ` • ${guest.phone}` : ""}
                        {guest.table_assignment ? ` • Table ${guest.table_assignment}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {url && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard.writeText(url);
                              setCopiedId(guest.id);
                              window.setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="mm-btn-gold-outline rounded-full px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1"
                          >
                            {copiedId === guest.id ? (
                              <Check className="w-3.5 h-3.5 text-[#C5A15D]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-[#C5A15D]" />
                            )}
                            {copiedId === guest.id ? "Copied" : "Copy Link"}
                          </button>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full bg-[#17345F] text-[#FFF8EF] px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1 hover:bg-[#102546]"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#EAC6C2]" />
                            WhatsApp
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteGuest(guest.id)}
                        aria-label={`Delete ${guest.full_name}`}
                        className="p-1.5 rounded-full text-[#77716C] hover:text-[#A66C72]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="luxury-card rounded-3xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-luxury text-2xl font-semibold text-[#17345F] flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#C5A15D]" />
                Event Checklist, Budget &amp; Vendors
              </h2>
              <p className="text-xs text-[#77716C] mt-1">
                Keep track of planning tasks, estimated budget, and vendor contacts in one place.
              </p>
            </div>
            <div className="rounded-full border border-[#C5A15D]/60 bg-[#FFF8EF] px-4 py-1.5 text-xs font-semibold text-[#17345F]">
              Total Budget: LKR {totalBudget.toLocaleString()}
            </div>
          </div>

          <form onSubmit={handleAddPlanningItem} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select
              value={itemType}
              onChange={(e) => setItemType(e.target.value as PlanningItem["item_type"])}
              className="rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3 py-2 text-sm text-[#263653]"
            >
              <option value="checklist">Checklist Task</option>
              <option value="budget">Budget Item</option>
              <option value="vendor">Vendor Contact</option>
            </select>
            <input
              value={itemTitle}
              onChange={(e) => setItemTitle(e.target.value)}
              placeholder="Title (e.g. Book photographer) *"
              required
              className="sm:col-span-2 rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3.5 py-2 text-sm text-[#263653]"
            />
            {itemType === "budget" ? (
              <input
                type="number"
                min="0"
                value={itemAmount}
                onChange={(e) => setItemAmount(e.target.value)}
                placeholder="Amount (LKR)"
                className="rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3 py-2 text-sm text-[#263653]"
              />
            ) : itemType === "vendor" ? (
              <input
                value={itemContact}
                onChange={(e) => setItemContact(e.target.value)}
                placeholder="Phone / Contact"
                className="rounded-xl border border-[#EADEC9] bg-[#FFF8EF] px-3 py-2 text-sm text-[#263653]"
              />
            ) : (
              <div className="hidden sm:block" />
            )}
            <button
              type="submit"
              disabled={submitting || migrationRequired}
              className="mm-btn-navy rounded-xl px-4 py-2 text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Plus className="w-4 h-4 text-[#C5A15D]" />
              Add
            </button>
          </form>

          {items.length === 0 ? (
            <p className="text-sm text-[#77716C] text-center py-8">
              No planning items yet. Add a checklist task, budget item, or vendor above.
            </p>
          ) : (
            <div className="divide-y divide-[#EADEC9]">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleItem(item)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    {item.is_completed ? (
                      <CheckSquare className="w-4 h-4 text-[#C5A15D] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#77716C] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          item.is_completed
                            ? "line-through text-[#77716C]"
                            : "text-[#17345F]"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] uppercase tracking-wider text-[#77716C]">
                        {item.item_type}
                        {item.item_type === "budget"
                          ? ` • LKR ${Number(item.estimated_amount || 0).toLocaleString()}`
                          : ""}
                        {item.vendor_contact ? ` • ${item.vendor_contact}` : ""}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 rounded-full text-[#77716C] hover:text-[#A66C72]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
