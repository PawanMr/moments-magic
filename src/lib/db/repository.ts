import crypto from "crypto";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { mutateLocalDb, readLocalDb } from "@/lib/db/local-store";
import {
  dispatchNotification,
  listCustomerNotifications,
} from "@/lib/notifications/service";
import { sanitizeSlug } from "@/lib/security/sanitize";
import type {
  Category,
  Currency,
  Customer,
  Faq,
  Invitation,
  InvitationConfig,
  InvitationStatus,
  Language,
  Notification,
  Order,
  OrderStatus,
  OrderUpload,
  Package,
  Payment,
  PaymentGateway,
  PaymentStatus,
  Profile,
  Revision,
  RevisionStatus,
  Rsvp,
  RsvpAttendance,
  SiteSetting,
  Template,
  TemplateType,
} from "@/types/database";

function shouldUseSupabase() {
  return isSupabaseConfigured();
}

function getClient() {
  return createSupabaseAdminClient();
}

export async function getSystemStatus() {
  return {
    databaseMode: shouldUseSupabase() ? "supabase" : "local",
    supabaseConfigured: shouldUseSupabase(),
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    payhereConfigured: Boolean(
      process.env.PAYHERE_MERCHANT_ID && process.env.PAYHERE_MERCHANT_SECRET
    ),
    payhereSandbox: process.env.PAYHERE_SANDBOX !== "false",
  };
}

// ============================================================================
// CATALOG: CATEGORIES, TEMPLATES, PACKAGES, FAQS, SITE SETTINGS
// ============================================================================

export async function listCategories(includeInactive = false): Promise<Category[]> {
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return [];
    let q = supabase.from("categories").select("*").order("display_order");
    if (!includeInactive) q = q.eq("is_active", true);
    const { data } = await q;
    return (data || []) as Category[];
  }
  const db = readLocalDb();
  return db.categories
    .filter((c) => includeInactive || c.is_active)
    .sort((a, b) => a.display_order - b.display_order);
}

export async function listTemplates(options?: {
  categorySlug?: string;
  includeInactive?: boolean;
  featuredOnly?: boolean;
}): Promise<Template[]> {
  const categories = await listCategories(true);
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return [];
    let q = supabase.from("templates").select("*").order("is_featured", { ascending: false });
    if (!options?.includeInactive) q = q.eq("is_active", true);
    if (options?.featuredOnly) q = q.eq("is_featured", true);
    if (options?.categorySlug) {
      const cat = categories.find((c) => c.slug === options.categorySlug);
      if (cat) q = q.eq("category_id", cat.id);
      else return [];
    }
    const { data } = await q;
    return (data || []) as Template[];
  }
  const db = readLocalDb();
  let items = db.templates.filter((t) => options?.includeInactive || t.is_active);
  if (options?.featuredOnly) items = items.filter((t) => t.is_featured);
  if (options?.categorySlug) {
    const cat = categories.find((c) => c.slug === options.categorySlug);
    if (!cat) return [];
    items = items.filter((t) => t.category_id === cat.id);
  }
  return items.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
}

export async function getTemplateByIdOrSlug(idOrSlug: string): Promise<Template | null> {
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return null;
    const { data } = await supabase
      .from("templates")
      .select("*")
      .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`)
      .maybeSingle();
    return (data as Template) || null;
  }
  const db = readLocalDb();
  return db.templates.find((t) => t.id === idOrSlug || t.slug === idOrSlug) || null;
}

export async function upsertTemplate(input: Partial<Template> & { id?: string }): Promise<Template> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    if (input.id) {
      const { data, error } = await supabase
        .from("templates")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as Template;
    }
    const { data, error } = await supabase
      .from("templates")
      .insert({ ...input, slug: sanitizeSlug(input.slug || input.name_en || "template") })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Template;
  }

  return mutateLocalDb((db) => {
    if (input.id) {
      const idx = db.templates.findIndex((t) => t.id === input.id);
      if (idx === -1) throw new Error("Template not found");
      db.templates[idx] = { ...db.templates[idx], ...input, updated_at: now };
      return db.templates[idx];
    }
    const created: Template = {
      id: `tpl-${crypto.randomUUID().slice(0, 8)}`,
      category_id: input.category_id || db.categories[0]?.id || "cat-birthday-001",
      slug: sanitizeSlug(input.slug || input.name_en || `template-${Date.now()}`),
      name_en: input.name_en || "New Template",
      name_si: input.name_si || input.name_en || "නව ආකෘතිය",
      description_en: input.description_en || "",
      description_si: input.description_si || "",
      template_type: (input.template_type || "birthday") as TemplateType,
      cover_image: input.cover_image || "/images/hero-celebration.svg",
      animation_style: input.animation_style || "envelope-reveal",
      default_palette: input.default_palette || {
        primary: "#C68F91",
        accent: "#C5A46D",
        background: "#FFFCF8",
        text: "#352923",
      },
      default_config: input.default_config || {},
      price_lkr: Number(input.price_lkr ?? 5500),
      price_usd: Number(input.price_usd ?? 24),
      is_featured: Boolean(input.is_featured),
      is_active: input.is_active ?? true,
      created_at: now,
      updated_at: now,
    };
    db.templates.push(created);
    return created;
  });
}

export async function deleteTemplate(id: string): Promise<void> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { error } = await supabase.from("templates").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.templates = db.templates.filter((t) => t.id !== id);
  });
}

export async function listPackages(includeInactive = false): Promise<Package[]> {
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return [];
    let q = supabase.from("packages").select("*").order("display_order");
    if (!includeInactive) q = q.eq("is_active", true);
    const { data } = await q;
    return (data || []) as Package[];
  }
  const db = readLocalDb();
  return db.packages
    .filter((p) => includeInactive || p.is_active)
    .sort((a, b) => a.display_order - b.display_order);
}

export async function createPackage(input: {
  slug: string;
  name_en: string;
  name_si: string;
  description_en: string;
  description_si: string;
  features_en: string[];
  features_si: string[];
  price_lkr: number;
  price_usd: number;
  discount_percent: number;
  is_popular: boolean;
  is_active: boolean;
}): Promise<Package> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data, error } = await supabase
      .from("packages")
      .insert({
        ...input,
        display_order: 10,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Package;
  }
  return mutateLocalDb((db) => {
    const pkg: Package = {
      id: `pkg-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      display_order: db.packages.length + 1,
      created_at: now,
      updated_at: now,
    };
    db.packages.push(pkg);
    return pkg;
  });
}

export async function updatePackage(id: string, patch: Partial<Package>): Promise<Package> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data, error } = await supabase
      .from("packages")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Package;
  }
  return mutateLocalDb((db) => {
    const idx = db.packages.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Package not found");
    db.packages[idx] = { ...db.packages[idx], ...patch, updated_at: now };
    return db.packages[idx];
  });
}

export async function listFaqs(includeInactive = false): Promise<Faq[]> {
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return [];
    let q = supabase.from("faqs").select("*").order("display_order");
    if (!includeInactive) q = q.eq("is_active", true);
    const { data } = await q;
    return (data || []) as Faq[];
  }
  const db = readLocalDb();
  return db.faqs
    .filter((f) => includeInactive || f.is_active)
    .sort((a, b) => a.display_order - b.display_order);
}

export async function upsertFaq(input: Partial<Faq> & { id?: string }): Promise<Faq> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    if (input.id) {
      const { data, error } = await supabase
        .from("faqs")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as Faq;
    }
    const { data, error } = await supabase.from("faqs").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data as Faq;
  }
  return mutateLocalDb((db) => {
    if (input.id) {
      const idx = db.faqs.findIndex((f) => f.id === input.id);
      if (idx === -1) throw new Error("FAQ not found");
      db.faqs[idx] = { ...db.faqs[idx], ...input, updated_at: now };
      return db.faqs[idx];
    }
    const created: Faq = {
      id: `faq-${crypto.randomUUID().slice(0, 8)}`,
      question_en: input.question_en || "",
      question_si: input.question_si || input.question_en || "",
      answer_en: input.answer_en || "",
      answer_si: input.answer_si || input.answer_en || "",
      category: input.category || "general",
      display_order: input.display_order ?? db.faqs.length + 1,
      is_active: input.is_active ?? true,
      created_at: now,
      updated_at: now,
    };
    db.faqs.push(created);
    return created;
  });
}

export async function deleteFaq(id: string): Promise<void> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    db.faqs = db.faqs.filter((f) => f.id !== id);
  });
}

export async function markAdminNotificationsRead(): Promise<void> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_role", "admin")
      .eq("is_read", false);
    return;
  }
  await mutateLocalDb((db) => {
    for (const n of db.notifications) {
      if (n.recipient_role === "admin") n.is_read = true;
    }
  });
}

export async function getSiteSettings(): Promise<Record<string, Record<string, unknown>>> {
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return {};
    const { data } = await supabase.from("site_settings").select("*");
    const result: Record<string, Record<string, unknown>> = {};
    for (const row of (data || []) as SiteSetting[]) {
      result[row.key] = row.value;
    }
    return result;
  }
  const db = readLocalDb();
  const result: Record<string, Record<string, unknown>> = {};
  for (const row of db.site_settings) {
    result[row.key] = row.value;
  }
  return result;
}

export async function updateSiteSetting(key: string, value: Record<string, unknown>): Promise<void> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, value, updated_at: now }, { onConflict: "key" });
    if (error) throw new Error(error.message);
    return;
  }
  await mutateLocalDb((db) => {
    const idx = db.site_settings.findIndex((s) => s.key === key);
    if (idx >= 0) {
      db.site_settings[idx] = { ...db.site_settings[idx], value, updated_at: now };
    } else {
      db.site_settings.push({ id: `set-${key}`, key, value, updated_at: now });
    }
  });
}

// ============================================================================
// INVITATIONS & RSVPS
// ============================================================================

export async function listInvitations(options?: {
  publishedOnly?: boolean;
  demoOnly?: boolean;
}): Promise<Invitation[]> {
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return [];
    let q = supabase.from("invitations").select("*").order("created_at", { ascending: false });
    if (options?.publishedOnly) q = q.eq("status", "published");
    if (options?.demoOnly) q = q.eq("is_demo", true);
    const { data } = await q;
    return (data || []) as Invitation[];
  }
  const db = readLocalDb();
  return db.invitations
    .filter((i) => (!options?.publishedOnly || i.status === "published") && (!options?.demoOnly || i.is_demo))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getInvitationBySlug(slug: string, includeUnpublished = false): Promise<Invitation | null> {
  const normalized = sanitizeSlug(slug);
  if (shouldUseSupabase()) {
    const supabase = getClient() || (await createSupabaseServerClient());
    if (!supabase) return null;
    let q = supabase.from("invitations").select("*").eq("slug", normalized);
    if (!includeUnpublished) q = q.eq("status", "published");
    const { data } = await q.maybeSingle();
    return (data as Invitation) || null;
  }
  const db = readLocalDb();
  return (
    db.invitations.find(
      (i) => i.slug === normalized && (includeUnpublished || i.status === "published")
    ) || null
  );
}

export async function getInvitationById(id: string): Promise<Invitation | null> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) return null;
    const { data } = await supabase.from("invitations").select("*").eq("id", id).maybeSingle();
    return (data as Invitation) || null;
  }
  const db = readLocalDb();
  return db.invitations.find((i) => i.id === id) || null;
}

export async function saveInvitation(input: {
  id?: string;
  order_id?: string | null;
  template_id?: string | null;
  customer_id?: string | null;
  slug: string;
  title: string;
  template_type: TemplateType;
  language: Language;
  status: InvitationStatus;
  config: InvitationConfig;
}): Promise<Invitation> {
  const now = new Date().toISOString();
  const cleanSlug = sanitizeSlug(input.slug) || `invite-${Date.now()}`;
  const publishedAt = input.status === "published" ? now : null;

  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");

    let saved: Invitation;
    if (input.id) {
      const { data, error } = await supabase
        .from("invitations")
        .update({
          slug: cleanSlug,
          title: input.title,
          template_type: input.template_type,
          template_id: input.template_id ?? null,
          language: input.language,
          status: input.status,
          config: input.config,
          published_at: publishedAt,
          updated_at: now,
        })
        .eq("id", input.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      saved = data as Invitation;
    } else {
      const { data, error } = await supabase
        .from("invitations")
        .insert({
          order_id: input.order_id ?? null,
          template_id: input.template_id ?? null,
          customer_id: input.customer_id ?? null,
          slug: cleanSlug,
          title: input.title,
          template_type: input.template_type,
          language: input.language,
          status: input.status,
          is_demo: false,
          config: input.config,
          published_at: publishedAt,
        })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      saved = data as Invitation;
    }

    if (input.order_id) {
      await supabase
        .from("orders")
        .update({
          invitation_id: saved.id,
          ...(input.status === "published" ? { status: "Delivered" } : {}),
          updated_at: now,
        })
        .eq("id", input.order_id);
    }
    return saved;
  }

  return mutateLocalDb((db) => {
    const conflict = db.invitations.find((i) => i.slug === cleanSlug && i.id !== input.id);
    if (conflict) {
      throw new Error(`The slug "${cleanSlug}" is already in use.`);
    }

    let saved: Invitation;
    if (input.id) {
      const idx = db.invitations.findIndex((i) => i.id === input.id);
      if (idx === -1) throw new Error("Invitation not found");
      db.invitations[idx] = {
        ...db.invitations[idx],
        slug: cleanSlug,
        title: input.title,
        template_type: input.template_type,
        template_id: input.template_id ?? db.invitations[idx].template_id,
        language: input.language,
        status: input.status,
        config: input.config,
        published_at: input.status === "published" ? db.invitations[idx].published_at || now : db.invitations[idx].published_at,
        updated_at: now,
      };
      saved = db.invitations[idx];
    } else {
      saved = {
        id: `inv-${crypto.randomUUID().slice(0, 8)}`,
        order_id: input.order_id ?? null,
        template_id: input.template_id ?? null,
        customer_id: input.customer_id ?? null,
        slug: cleanSlug,
        title: input.title,
        template_type: input.template_type,
        language: input.language,
        status: input.status,
        is_demo: false,
        config: input.config,
        published_at: publishedAt,
        created_at: now,
        updated_at: now,
      };
      db.invitations.push(saved);
    }

    if (saved.order_id) {
      const order = db.orders.find((o) => o.id === saved.order_id);
      if (order) {
        order.invitation_id = saved.id;
        if (input.status === "published") {
          order.status = "Delivered";
          if (order.profile_id) {
            db.notifications.push({
              id: `notif-${crypto.randomUUID().slice(0, 8)}`,
              recipient_role: "customer",
              recipient_id: order.profile_id,
              title_en: "Your Invitation Is Live!",
              title_si: "ඔබේ ආරාධනාව දැන් සජීවීයි!",
              body_en: `Order ${order.order_number} has been published at /i/${saved.slug}`,
              body_si: `ඇණවුම ${order.order_number} /i/${saved.slug} හි ප්‍රකාශයට පත් කර ඇත`,
              type: "invitation_delivered",
              reference_id: order.id,
              is_read: false,
              created_at: now,
            });
          }
        }
        order.updated_at = now;
      }
    }

    return saved;
  });
}

export async function createRsvp(input: {
  invitationId: string;
  guestName: string;
  guestEmail?: string | null;
  attendance: RsvpAttendance;
  attendeeCount: number;
  message?: string | null;
}): Promise<Rsvp> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase client required");
    const { data, error } = await supabase
      .from("rsvps")
      .insert({
        invitation_id: input.invitationId,
        guest_name: input.guestName,
        guest_email: input.guestEmail || null,
        attendance: input.attendance,
        attendee_count: input.attendeeCount,
        message: input.message || null,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Rsvp;
  }

  return mutateLocalDb((db) => {
    const inv = db.invitations.find((i) => i.id === input.invitationId && i.status === "published");
    if (!inv) throw new Error("Invitation not found or not accepting RSVPs");

    const rsvp: Rsvp = {
      id: `rsvp-${crypto.randomUUID().slice(0, 8)}`,
      invitation_id: input.invitationId,
      guest_name: input.guestName,
      guest_email: input.guestEmail || null,
      attendance: input.attendance,
      attendee_count: input.attendeeCount,
      message: input.message || null,
      created_at: now,
    };
    db.rsvps.push(rsvp);

    db.notifications.push({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      recipient_role: "admin",
      recipient_id: null,
      title_en: `New RSVP for ${inv.title}`,
      title_si: `${inv.title} සඳහා නව RSVP ප්‍රතිචාරයක්`,
      body_en: `${input.guestName} responded "${input.attendance}" (${input.attendeeCount} guest(s)).`,
      body_si: `${input.guestName} විසින් "${input.attendance}" ලෙස තහවුරු කරන ලදී.`,
      type: "rsvp_received",
      reference_id: inv.id,
      is_read: false,
      created_at: now,
    });

    return rsvp;
  });
}

export async function listRsvps(invitationId?: string): Promise<Rsvp[]> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) return [];
    let q = supabase.from("rsvps").select("*").order("created_at", { ascending: false });
    if (invitationId) q = q.eq("invitation_id", invitationId);
    const { data } = await q;
    return (data || []) as Rsvp[];
  }
  const db = readLocalDb();
  return db.rsvps
    .filter((r) => !invitationId || r.invitation_id === invitationId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

// ============================================================================
// ORDERS, UPLOADS, REVISIONS, PAYMENTS
// ============================================================================

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `MM-${datePart}-${rand}`;
}

export async function createOrder(input: {
  profileId: string | null;
  customerName: string;
  customerEmail: string;
  contactNumber: string;
  country: string;
  preferredLanguage: Language;
  eventType: string;
  templateId: string | null;
  packageId: string | null;
  eventPersonName: string;
  partnerName?: string | null;
  eventDate: string;
  eventTime: string;
  eventVenue: string;
  googleMapsUrl?: string | null;
  invitationMessage: string;
  preferredColors?: string | null;
  additionalInstructions?: string | null;
  currency: Currency;
  uploads?: { fileName: string; fileUrl: string; storagePath: string; mimeType: string; fileSize: number }[];
}): Promise<Order> {
  const now = new Date().toISOString();
  const packages = await listPackages(true);
  const templates = await listTemplates({ includeInactive: true });

  const pkg = packages.find((p) => p.id === input.packageId);
  const tpl = templates.find((t) => t.id === input.templateId);

  if (input.packageId && !pkg) {
    throw new Error("Selected package was not found.");
  }
  if (input.templateId && !tpl) {
    throw new Error("Selected template was not found.");
  }

  let amount = 0;
  if (pkg) {
    const raw = input.currency === "LKR" ? pkg.price_lkr : pkg.price_usd;
    amount = pkg.discount_percent > 0 ? Math.round(raw * (1 - pkg.discount_percent / 100)) : raw;
  } else if (tpl) {
    amount = input.currency === "LKR" ? tpl.price_lkr : tpl.price_usd;
  } else {
    throw new Error("Please select a package or template.");
  }

  const orderNumber = generateOrderNumber();

  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");

    const { data: existingCust } = await supabase
      .from("customers")
      .select("id")
      .eq("email", input.customerEmail.toLowerCase())
      .maybeSingle();

    let customerId = existingCust?.id as string | undefined;
    if (!customerId) {
      const { data: newCust } = await supabase
        .from("customers")
        .insert({
          profile_id: input.profileId,
          full_name: input.customerName,
          email: input.customerEmail.toLowerCase(),
          phone: input.contactNumber,
          country: input.country,
          preferred_language: input.preferredLanguage,
        })
        .select("id")
        .single();
      customerId = newCust?.id;
    }

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_id: customerId ?? null,
        profile_id: input.profileId,
        customer_name: input.customerName,
        customer_email: input.customerEmail.toLowerCase(),
        contact_number: input.contactNumber,
        country: input.country,
        preferred_language: input.preferredLanguage,
        event_type: input.eventType,
        template_id: input.templateId,
        package_id: input.packageId,
        event_person_name: input.eventPersonName,
        partner_name: input.partnerName || null,
        event_date: input.eventDate,
        event_time: input.eventTime,
        event_venue: input.eventVenue,
        google_maps_url: input.googleMapsUrl || null,
        invitation_message: input.invitationMessage,
        preferred_colors: input.preferredColors || null,
        additional_instructions: input.additionalInstructions || null,
        currency: input.currency,
        total_amount: amount,
        status: "Pending",
        payment_status: "pending",
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    if (input.uploads?.length) {
      await supabase.from("order_uploads").insert(
        input.uploads.map((u) => ({
          order_id: order.id,
          file_name: u.fileName,
          file_url: u.fileUrl,
          storage_path: u.storagePath,
          mime_type: u.mimeType,
          file_size: u.fileSize,
        }))
      );
    }

    await supabase.from("notifications").insert({
      recipient_role: "admin",
      title_en: `New Order ${orderNumber}`,
      title_si: `නව ඇණවුම ${orderNumber}`,
      body_en: `${input.customerName} ordered ${input.eventType} invitation (${input.currency} ${amount}).`,
      body_si: `${input.customerName} විසින් ${input.eventType} ආරාධනාවක් ඇණවුම් කර ඇත.`,
      type: "new_order",
      reference_id: order.id,
    });

    return order as Order;
  }

  return mutateLocalDb((db) => {
    const emailLower = input.customerEmail.toLowerCase();
    let customer = db.customers.find((c) => c.email.toLowerCase() === emailLower);
    if (!customer) {
      customer = {
        id: `cust-${crypto.randomUUID().slice(0, 8)}`,
        profile_id: input.profileId,
        full_name: input.customerName,
        email: emailLower,
        phone: input.contactNumber,
        country: input.country,
        preferred_language: input.preferredLanguage,
        notes: null,
        created_at: now,
        updated_at: now,
      };
      db.customers.push(customer);
    }

    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      order_number: orderNumber,
      customer_id: customer.id,
      profile_id: input.profileId,
      customer_name: input.customerName,
      customer_email: emailLower,
      contact_number: input.contactNumber,
      country: input.country,
      preferred_language: input.preferredLanguage,
      event_type: input.eventType,
      template_id: input.templateId,
      package_id: input.packageId,
      event_person_name: input.eventPersonName,
      partner_name: input.partnerName || null,
      event_date: input.eventDate,
      event_time: input.eventTime,
      event_venue: input.eventVenue,
      google_maps_url: input.googleMapsUrl || null,
      invitation_message: input.invitationMessage,
      preferred_colors: input.preferredColors || null,
      additional_instructions: input.additionalInstructions || null,
      currency: input.currency,
      total_amount: amount,
      status: "Pending",
      payment_status: "pending",
      internal_notes: null,
      invitation_id: null,
      created_at: now,
      updated_at: now,
    };

    db.orders.push(order);

    db.order_items.push({
      id: `oi-${crypto.randomUUID().slice(0, 8)}`,
      order_id: order.id,
      template_id: input.templateId,
      package_id: input.packageId,
      description: `${tpl?.name_en || input.eventType} — ${pkg?.name_en || "Standard"}`,
      unit_price: amount,
      currency: input.currency,
      quantity: 1,
      created_at: now,
    });

    if (input.uploads?.length) {
      for (const u of input.uploads) {
        const up: OrderUpload = {
          id: `up-${crypto.randomUUID().slice(0, 8)}`,
          order_id: order.id,
          file_name: u.fileName,
          file_url: u.fileUrl,
          storage_path: u.storagePath,
          mime_type: u.mimeType,
          file_size: u.fileSize,
          created_at: now,
        };
        db.order_uploads.push(up);
      }
    }

    db.notifications.push({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      recipient_role: "admin",
      recipient_id: null,
      title_en: `New Order ${orderNumber}`,
      title_si: `නව ඇණවුම ${orderNumber}`,
      body_en: `${input.customerName} ordered ${input.eventType} invitation (${input.currency} ${amount}).`,
      body_si: `${input.customerName} විසින් ${input.eventType} ආරාධනාවක් ඇණවුම් කර ඇත.`,
      type: "new_order",
      reference_id: order.id,
      is_read: false,
      created_at: now,
    });

    return order;
  });
}

export async function listOrdersForCustomer(profileId: string, email: string): Promise<{
  orders: Order[];
  invitations: Invitation[];
  revisions: Revision[];
  payments: Payment[];
  uploads: OrderUpload[];
  templates: Template[];
  packages: Package[];
  notifications: Notification[];
}> {
  const notifications = await listCustomerNotifications(profileId);
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) {
      return {
        orders: [],
        invitations: [],
        revisions: [],
        payments: [],
        uploads: [],
        templates: [],
        packages: [],
        notifications,
      };
    }
    const { data: orders } = await supabase
      .from("orders")
      .select("*")
      .or(`profile_id.eq.${profileId},customer_email.eq.${email.toLowerCase()}`)
      .order("created_at", { ascending: false });
    const orderList = (orders || []) as Order[];
    const orderIds = orderIdsFrom(orderList);
    const invIds = orderList.map((o) => o.invitation_id).filter(Boolean) as string[];

    const [invByIdRes, invByOrderRes, revRes, payRes, uplRes, tplRes, pkgRes] = await Promise.all([
      invIds.length ? supabase.from("invitations").select("*").in("id", invIds) : { data: [] },
      orderIds.length ? supabase.from("invitations").select("*").in("order_id", orderIds) : { data: [] },
      orderIds.length ? supabase.from("revisions").select("*").in("order_id", orderIds) : { data: [] },
      orderIds.length ? supabase.from("payments").select("*").in("order_id", orderIds) : { data: [] },
      orderIds.length ? supabase.from("order_uploads").select("*").in("order_id", orderIds) : { data: [] },
      supabase.from("templates").select("*"),
      supabase.from("packages").select("*"),
    ]);

    const invMap = new Map<string, Invitation>();
    for (const row of [...(invByIdRes.data || []), ...(invByOrderRes.data || [])]) {
      const inv = row as Invitation;
      invMap.set(inv.id, inv);
    }

    return {
      orders: orderList,
      invitations: Array.from(invMap.values()),
      revisions: (revRes.data || []) as Revision[],
      payments: (payRes.data || []) as Payment[],
      uploads: (uplRes.data || []) as OrderUpload[],
      templates: (tplRes.data || []) as Template[],
      packages: (pkgRes.data || []) as Package[],
      notifications,
    };
  }

  const db = readLocalDb();
  const orders = db.orders
    .filter(
      (o) =>
        o.profile_id === profileId ||
        o.customer_email.toLowerCase() === email.toLowerCase()
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const orderIds = new Set(orders.map((o) => o.id));
  const invIds = new Set(orders.map((o) => o.invitation_id).filter(Boolean));

  return {
    orders,
    invitations: db.invitations.filter((i) => invIds.has(i.id)),
    revisions: db.revisions.filter((r) => orderIds.has(r.order_id)),
    payments: db.payments.filter((p) => orderIds.has(p.order_id)),
    uploads: db.order_uploads.filter((u) => orderIds.has(u.order_id)),
    templates: db.templates,
    packages: db.packages,
    notifications,
  };
}

function orderIdsFrom(orders: Order[]): string[] {
  return orders.map((o) => o.id);
}

export async function listAllAdminData() {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) {
      throw new Error("Supabase admin client required");
    }
    const [orders, customers, uploads, invitations, rsvps, payments, revisions, notifications] =
      await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("customers").select("*").order("created_at", { ascending: false }),
        supabase.from("order_uploads").select("*"),
        supabase.from("invitations").select("*").order("created_at", { ascending: false }),
        supabase.from("rsvps").select("*").order("created_at", { ascending: false }),
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
        supabase.from("revisions").select("*").order("created_at", { ascending: false }),
        supabase.from("notifications").select("*").eq("recipient_role", "admin").order("created_at", { ascending: false }),
      ]);
    return {
      orders: (orders.data || []) as Order[],
      customers: (customers.data || []) as Customer[],
      uploads: (uploads.data || []) as OrderUpload[],
      invitations: (invitations.data || []) as Invitation[],
      rsvps: (rsvps.data || []) as Rsvp[],
      payments: (payments.data || []) as Payment[],
      revisions: (revisions.data || []) as Revision[],
      notifications: (notifications.data || []) as Notification[],
    };
  }

  const db = readLocalDb();
  return {
    orders: [...db.orders].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    customers: [...db.customers].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    uploads: db.order_uploads,
    invitations: [...db.invitations].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    rsvps: [...db.rsvps].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    payments: [...db.payments].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    revisions: [...db.revisions].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    notifications: db.notifications
      .filter((n) => n.recipient_role === "admin")
      .sort((a, b) => b.created_at.localeCompare(a.created_at)),
  };
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) return null;
    const { data } = await supabase.from("orders").select("*").eq("id", orderId).maybeSingle();
    return (data as Order) || null;
  }
  const db = readLocalDb();
  return db.orders.find((o) => o.id === orderId) || null;
}

export async function updateOrderAdmin(
  orderId: string,
  patch: { status?: OrderStatus; internal_notes?: string; payment_status?: PaymentStatus }
): Promise<Order> {
  const now = new Date().toISOString();
  let updated: Order;
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data, error } = await supabase
      .from("orders")
      .update({ ...patch, updated_at: now })
      .eq("id", orderId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    updated = data as Order;
  } else {
    updated = await mutateLocalDb((db) => {
      const idx = db.orders.findIndex((o) => o.id === orderId);
      if (idx === -1) throw new Error("Order not found");
      db.orders[idx] = { ...db.orders[idx], ...patch, updated_at: now };
      return db.orders[idx];
    });
  }

  if (patch.status) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const eventType =
      patch.status === "Approved"
        ? "invitation_approved"
        : patch.status === "Delivered"
          ? "invitation_delivered"
          : "order_status_changed";
    void dispatchNotification({
      recipientRole: "customer",
      recipientId: updated.profile_id,
      recipientEmail: updated.customer_email,
      recipientName: updated.customer_name,
      language: updated.preferred_language,
      type: eventType,
      dedupeKey: `ord-status-${updated.id}-${patch.status}`,
      titleEn: `Order ${updated.order_number}: ${patch.status}`,
      titleSi: `ඇණවුම ${updated.order_number}: ${patch.status}`,
      bodyEn: `Your invitation order status has been updated to ${patch.status}.`,
      bodySi: `ඔබගේ ඇණවුම් තත්ත්වය "${patch.status}" ලෙස යාවත්කාලීන කර ඇත.`,
      emailEvent: {
        eventType,
        orderNumber: updated.order_number,
        eventTitle: updated.event_person_name,
        statusLabel: patch.status,
        actionUrl: `${appUrl}/dashboard`,
      },
    });
  }

  return updated;
}

export async function createRevision(input: {
  orderId: string;
  profileId: string;
  email: string;
  message: string;
}): Promise<Revision> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data: order } = await supabase
      .from("orders")
      .select("id, profile_id, customer_id, customer_email, order_number")
      .eq("id", input.orderId)
      .single();
    if (!order || (order.profile_id !== input.profileId && order.customer_email !== input.email.toLowerCase())) {
      throw new Error("FORBIDDEN");
    }
    const { data, error } = await supabase
      .from("revisions")
      .insert({
        order_id: input.orderId,
        customer_id: order.customer_id,
        message: input.message,
        status: "pending",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase
      .from("orders")
      .update({ status: "Revision Requested", updated_at: now })
      .eq("id", input.orderId);
    return data as Revision;
  }

  return mutateLocalDb((db) => {
    const order = db.orders.find((o) => o.id === input.orderId);
    if (
      !order ||
      (order.profile_id !== input.profileId &&
        order.customer_email.toLowerCase() !== input.email.toLowerCase())
    ) {
      throw new Error("FORBIDDEN");
    }
    const rev: Revision = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      order_id: order.id,
      customer_id: order.customer_id,
      message: input.message,
      status: "pending",
      admin_response: null,
      created_at: now,
      updated_at: now,
    };
    db.revisions.push(rev);
    order.status = "Revision Requested";
    order.updated_at = now;
    db.notifications.push({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      recipient_role: "admin",
      recipient_id: null,
      title_en: `Revision Requested (${order.order_number})`,
      title_si: `සංශෝධන ඉල්ලීමක් (${order.order_number})`,
      body_en: input.message,
      body_si: input.message,
      type: "revision_requested",
      reference_id: order.id,
      is_read: false,
      created_at: now,
    });
    return rev;
  });
}

export async function updateRevisionAdmin(
  revisionId: string,
  status: RevisionStatus,
  adminResponse?: string
): Promise<Revision> {
  const now = new Date().toISOString();
  let updated: Revision;
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data, error } = await supabase
      .from("revisions")
      .update({ status, admin_response: adminResponse || null, updated_at: now })
      .eq("id", revisionId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    updated = data as Revision;
  } else {
    updated = await mutateLocalDb((db) => {
      const rev = db.revisions.find((r) => r.id === revisionId);
      if (!rev) throw new Error("Revision not found");
      rev.status = status;
      rev.admin_response = adminResponse || null;
      rev.updated_at = now;
      const order = db.orders.find((o) => o.id === rev.order_id);
      if (order && status === "approved") {
        order.status = "Designing";
        order.updated_at = now;
      }
      return rev;
    });
  }

  const order = await getOrderById(updated.order_id);
  if (order) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    void dispatchNotification({
      recipientRole: "customer",
      recipientId: order.profile_id,
      recipientEmail: order.customer_email,
      recipientName: order.customer_name,
      language: order.preferred_language,
      type: "revision_updated",
      dedupeKey: `rev-upd-${updated.id}-${status}`,
      titleEn: `Revision Update (${order.order_number})`,
      titleSi: `සංශෝධන යාවත්කාලීනය (${order.order_number})`,
      bodyEn: adminResponse || `Your revision request is now ${status.replace("_", " ")}.`,
      bodySi: adminResponse || `ඔබගේ සංශෝධන ඉල්ලීම "${status}" ලෙස යාවත්කාලීන කර ඇත.`,
      emailEvent: {
        eventType: "revision_updated",
        orderNumber: order.order_number,
        statusLabel: status.replace("_", " "),
        note: adminResponse,
        actionUrl: `${appUrl}/dashboard`,
      },
    });
  }

  return updated;
}

export async function recordPayment(input: {
  orderId: string;
  gateway: PaymentGateway;
  currency: Currency;
  amount: number;
  status: PaymentStatus;
  transactionReference: string;
  gatewayPayload?: Record<string, unknown>;
  verifiedBy?: string | null;
}): Promise<Payment> {
  const now = new Date().toISOString();
  const verifiedAt = input.status === "verified" ? now : null;

  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");

    const { data, error } = await supabase
      .from("payments")
      .upsert(
        {
          order_id: input.orderId,
          gateway: input.gateway,
          currency: input.currency,
          amount: input.amount,
          status: input.status,
          transaction_reference: input.transactionReference,
          gateway_payload: input.gatewayPayload || {},
          verified_by: input.verifiedBy || null,
          verified_at: verifiedAt,
          updated_at: now,
        },
        { onConflict: "transaction_reference" }
      )
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    if (input.status === "verified") {
      await supabase
        .from("orders")
        .update({ payment_status: "verified", status: "Paid", updated_at: now })
        .eq("id", input.orderId);
    }
    return data as Payment;
  }

  return mutateLocalDb((db) => {
    const existing = db.payments.find(
      (p) => p.transaction_reference === input.transactionReference
    );
    let payment: Payment;
    if (existing) {
      existing.status = input.status;
      existing.gateway_payload = input.gatewayPayload || existing.gateway_payload;
      existing.verified_by = input.verifiedBy || existing.verified_by;
      existing.verified_at = verifiedAt || existing.verified_at;
      existing.updated_at = now;
      payment = existing;
    } else {
      payment = {
        id: `pay-${crypto.randomUUID().slice(0, 8)}`,
        order_id: input.orderId,
        gateway: input.gateway,
        currency: input.currency,
        amount: input.amount,
        status: input.status,
        transaction_reference: input.transactionReference,
        gateway_payload: input.gatewayPayload || {},
        verified_by: input.verifiedBy || null,
        verified_at: verifiedAt,
        created_at: now,
        updated_at: now,
      };
      db.payments.push(payment);
    }

    const order = db.orders.find((o) => o.id === input.orderId);
    if (order && input.status === "verified") {
      order.payment_status = "verified";
      if (order.status === "Pending" || order.status === "Awaiting Payment") {
        order.status = "Paid";
      }
      order.updated_at = now;
    }
    return payment;
  });
}

export async function getProfileById(userId: string): Promise<Profile | null> {
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) return null;
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    return (data as Profile) || null;
  }
  const db = readLocalDb();
  return db.profiles.find((p) => p.id === userId) || null;
}

export async function updateCustomerProfile(
  userId: string,
  patch: { full_name: string; phone?: string | null; country: string; preferred_language: Language }
): Promise<Profile> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase client unavailable");
    const { data, error } = await supabase
      .from("profiles")
      .update({ ...patch, updated_at: now })
      .eq("id", userId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase
      .from("customers")
      .update({
        full_name: patch.full_name,
        phone: patch.phone ?? null,
        country: patch.country,
        preferred_language: patch.preferred_language,
        updated_at: now,
      })
      .eq("profile_id", userId);
    return data as Profile;
  }
  return mutateLocalDb((db) => {
    const profile = db.profiles.find((p) => p.id === userId);
    if (!profile) throw new Error("Profile not found");
    profile.full_name = patch.full_name;
    profile.phone = patch.phone ?? null;
    profile.country = patch.country;
    profile.preferred_language = patch.preferred_language;
    profile.updated_at = now;

    const cust = db.customers.find((c) => c.profile_id === userId);
    if (cust) {
      cust.full_name = patch.full_name;
      cust.phone = patch.phone ?? null;
      cust.country = patch.country;
      cust.preferred_language = patch.preferred_language;
      cust.updated_at = now;
    }
    return profile;
  });
}

export async function updateCustomerAdmin(
  customerId: string,
  patch: {
    full_name?: string;
    phone?: string | null;
    country?: string;
    preferred_language?: Language;
    notes?: string | null;
  }
): Promise<Customer> {
  const now = new Date().toISOString();
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data, error } = await supabase
      .from("customers")
      .update({ ...patch, updated_at: now })
      .eq("id", customerId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Customer;
  }
  return mutateLocalDb((db) => {
    const cust = db.customers.find((c) => c.id === customerId);
    if (!cust) throw new Error("Customer not found");
    if (patch.full_name !== undefined) cust.full_name = patch.full_name;
    if (patch.phone !== undefined) cust.phone = patch.phone;
    if (patch.country !== undefined) cust.country = patch.country;
    if (patch.preferred_language !== undefined) {
      cust.preferred_language = patch.preferred_language;
    }
    if (patch.notes !== undefined) cust.notes = patch.notes;
    cust.updated_at = now;
    return cust;
  });
}

export async function updatePaymentStatusAdmin(
  paymentId: string,
  status: PaymentStatus,
  verifiedBy: string
): Promise<Payment> {
  const now = new Date().toISOString();
  const verifiedAt = status === "verified" ? now : null;
  if (shouldUseSupabase()) {
    const supabase = getClient();
    if (!supabase) throw new Error("Supabase admin client required");
    const { data, error } = await supabase
      .from("payments")
      .update({
        status,
        verified_by: status === "verified" ? verifiedBy : null,
        verified_at: verifiedAt,
        updated_at: now,
      })
      .eq("id", paymentId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    const pay = data as Payment;
    await supabase
      .from("orders")
      .update({
        payment_status: status,
        ...(status === "verified" ? { status: "Paid" } : {}),
        updated_at: now,
      })
      .eq("id", pay.order_id);
    return pay;
  }
  return mutateLocalDb((db) => {
    const pay = db.payments.find((p) => p.id === paymentId);
    if (!pay) throw new Error("Payment record not found");
    pay.status = status;
    pay.verified_by = status === "verified" ? verifiedBy : null;
    pay.verified_at = verifiedAt;
    pay.updated_at = now;

    const order = db.orders.find((o) => o.id === pay.order_id);
    if (order) {
      order.payment_status = status;
      if (
        status === "verified" &&
        ["Pending", "Reviewing", "Awaiting Payment"].includes(order.status)
      ) {
        order.status = "Paid";
      }
      order.updated_at = now;
    }
    return pay;
  });
}
