export type Language = "en" | "si";
export type Currency = "LKR" | "USD";
export type UserRole = "customer" | "admin";

export type TemplateType =
  | "birthday"
  | "wedding"
  | "anniversary"
  | "baby-shower"
  | "graduation"
  | "engagement"
  | "greeting-card";

export type OrderStatus =
  | "Pending"
  | "Reviewing"
  | "Awaiting Payment"
  | "Paid"
  | "Designing"
  | "Revision Requested"
  | "Approved"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "pending" | "verified" | "failed" | "refunded";
export type PaymentGateway = "stripe" | "payhere" | "manual";
export type InvitationStatus = "draft" | "published" | "unpublished";
export type RsvpAttendance = "yes" | "no" | "maybe";
export type RevisionStatus = "pending" | "in_progress" | "approved" | "rejected";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  country: string;
  preferred_language: Language;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  profile_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  country: string;
  preferred_language: Language;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  profile_id: string;
  email: string;
  role: "super_admin" | "admin" | "editor";
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_si: string;
  description_en: string;
  description_si: string;
  cover_image: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvitationPalette {
  primary: string;
  accent: string;
  background: string;
  text: string;
}

export interface InvitationConfig {
  demoLabel?: string;
  eventTitle: string;
  eventTitleSi?: string;
  personName: string;
  personNameSi?: string;
  partnerName?: string;
  partnerNameSi?: string;
  ageOrMilestone?: string;
  eventDate: string;
  eventTime: string;
  eventTimezone?: string;
  venueName: string;
  venueAddress?: string;
  ceremonyDetails?: string;
  receptionDetails?: string;
  googleMapsUrl?: string;
  message: string;
  messageSi?: string;
  dressCode?: string;
  palette: InvitationPalette;
  animationsEnabled: boolean;
  entranceStyle?: "kandyan-walk" | "wax-envelope" | "royal-bespoke";
  designSlug?: string;
  countdownEnabled: boolean;
  rsvpEnabled: boolean;
  musicTrack: "champagne-waltz" | "ivory-serenade" | "candlelight-nocturne" | "starlight-lullaby" | "none";
  musicUrl?: string;
  photos: string[];
  closingNote?: string;
}

export interface Template {
  id: string;
  category_id: string;
  slug: string;
  name_en: string;
  name_si: string;
  description_en: string;
  description_si: string;
  template_type: TemplateType;
  cover_image: string;
  animation_style: string;
  default_palette: InvitationPalette;
  default_config: Partial<InvitationConfig>;
  price_lkr: number;
  price_usd: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TemplateAsset {
  id: string;
  template_id: string | null;
  asset_type: "image" | "music" | "illustration";
  title: string;
  url: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Package {
  id: string;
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
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  profile_id: string | null;
  customer_name: string;
  customer_email: string;
  contact_number: string;
  country: string;
  preferred_language: Language;
  event_type: string;
  template_id: string | null;
  package_id: string | null;
  event_person_name: string;
  partner_name: string | null;
  event_date: string;
  event_time: string;
  event_venue: string;
  google_maps_url: string | null;
  invitation_message: string;
  preferred_colors: string | null;
  additional_instructions: string | null;
  currency: Currency;
  total_amount: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  internal_notes: string | null;
  invitation_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  template_id: string | null;
  package_id: string | null;
  description: string;
  unit_price: number;
  currency: Currency;
  quantity: number;
  created_at: string;
}

export interface OrderUpload {
  id: string;
  order_id: string;
  file_name: string;
  file_url: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

export interface Invitation {
  id: string;
  order_id: string | null;
  template_id: string | null;
  customer_id: string | null;
  slug: string;
  title: string;
  template_type: TemplateType;
  language: Language;
  status: InvitationStatus;
  is_demo: boolean;
  config: InvitationConfig;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvitationAsset {
  id: string;
  invitation_id: string;
  asset_type: "photo" | "music" | "cover";
  url: string;
  caption: string | null;
  display_order: number;
  created_at: string;
}

export interface Rsvp {
  id: string;
  invitation_id: string;
  guest_name: string;
  guest_email: string | null;
  attendance: RsvpAttendance;
  attendee_count: number;
  message: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  gateway: PaymentGateway;
  currency: Currency;
  amount: number;
  status: PaymentStatus;
  transaction_reference: string;
  gateway_payload: Record<string, unknown>;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Revision {
  id: string;
  order_id: string;
  customer_id: string | null;
  message: string;
  status: RevisionStatus;
  admin_response: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  recipient_role: "admin" | "customer";
  recipient_id: string | null;
  title_en: string;
  title_si: string;
  body_en: string;
  body_si: string;
  type: string;
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Faq {
  id: string;
  question_en: string;
  question_si: string;
  answer_en: string;
  answer_si: string;
  category: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: Language;
  country: string;
  mode: "supabase" | "local";
}
