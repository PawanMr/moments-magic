# Moments & Magic — Luxury Digital Invitation Business Platform

> *"Don't Just Send an Invitation. Send an Experience."*

Moments & Magic is a full-stack, bilingual (**English** & **Sinhala**), multi-currency (**LKR** & **USD**) digital invitation platform built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Supabase (PostgreSQL, Auth, Storage), Stripe, and PayHere.

---

## Key Features

- **Public Storefront**: Luxury Warm Ivory, Soft Champagne, Dusty Rose & Champagne Gold design system with Playfair Display, DM Sans, and Noto Sans Sinhala typography.
- **Interactive Invitation Engine (`/i/[slug]`)**:
  - Wax-seal envelope opening animation (with `prefers-reduced-motion` accessibility support)
  - Template-specific experiences: Birthday (animated cake, balloons, confetti), Wedding (floral & monogrammed suites, dual ceremony/reception schedules), Anniversary (floating hearts), Baby Shower (pastel clouds & stars), Graduation, Engagement, and Greeting Cards
  - Live countdown timer, Google Maps link, photo gallery lightbox, user-initiated ambient Web Audio music player, bilingual toggle, and live RSVP submission
- **Customer Account & Order Workflow**:
  - Customer registration, login, forgot password, and password reset
  - Multi-step order form with Zod validation and secure multi-image uploads (`/api/uploads`)
  - Protected Customer Dashboard (`/dashboard`) with order tracking, live invitation link copy/preview, profile settings, and revision requests
- **Secure Admin Console (`/admin`)**:
  - Role-based access control (verified server-side via `admin_users` + `profiles`)
  - Order management, payment verification, revision approval/rejection
  - Visual Invitation Creator & Editor with live real-time preview, draft/publish/unpublish/republish, and custom `/i/[slug]` generation
  - Template management, LKR/USD package pricing, website announcement editor, and RSVP CSV export
- **Payment Architecture**:
  - **Stripe** (USD / International Checkout + webhook signature verification)
  - **PayHere** (LKR / Sri Lanka local gateway + `md5sig` server-side webhook verification)

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

> **Dual Storage Mode**:
> - If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are **left empty**, the app runs using a local file-backed persistent store in `.data/moments-magic-db.json` with local uploads in `public/uploads/` and HMAC-signed HTTP-only session cookies.
> - When Supabase Cloud keys are provided in `.env.local`, the app automatically uses **Supabase PostgreSQL, Supabase Auth, RLS, and Supabase Storage**.

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Database Setup

1. Create a project in [Supabase Cloud](https://supabase.com).
2. Open the **SQL Editor** and run the migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_storage.sql`
3. Seed initial categories, templates, packages, FAQs, and demo invitations:
   - `supabase/seed.sql`
4. Copy your Project URL, `anon` public key, and `service_role` secret key into `.env.local`.

### Setting Up an Admin Account

**In Local Persistent Store Mode**:
- Bootstrap admin email/password defaults to `ADMIN_SEED_EMAIL` (`admin@momentsandmagic.com`) and `ADMIN_SEED_PASSWORD` (`ChangeMe123!`) from `.env.example` / `.env.local`. Change this immediately before any public deployment.

**In Supabase Cloud Mode**:
1. Register a normal user via `/auth/register` or Supabase Auth Dashboard.
2. Promote that user to admin in Supabase SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
INSERT INTO public.admin_users (profile_id, email, role, is_active)
SELECT id, email, 'super_admin', TRUE FROM public.profiles WHERE email = 'your-admin@example.com'
ON CONFLICT (profile_id) DO UPDATE SET is_active = TRUE;
```

---

## Payment Gateway Setup

- **Stripe (International / USD)**:
  - Set `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET`.
  - Point Stripe Webhook endpoint to `https://yourdomain.com/api/payments/stripe/webhook` for `checkout.session.completed`, `checkout.session.expired`, and `payment_intent.payment_failed`.
- **PayHere (Sri Lanka / LKR)**:
  - Set `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, and `PAYHERE_SANDBOX=true` (for sandbox testing) or `false` (for production).
  - Notify URL: `https://yourdomain.com/api/payments/payhere/webhook`.

---

## Email Notification Configuration

- Set `RESEND_API_KEY` and `EMAIL_FROM` in `.env.local` to enable automated branded HTML email delivery (registration, order confirmation, status updates, payment confirmation/failure, revisions, and live invitation delivery).
- When `RESEND_API_KEY` is omitted, in-app notifications still persist to the Customer Notification Center and Admin Studio Console while email delivery remains marked `awaiting_provider_config`.

---

## Production Build Commands

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

---

## Vercel Deployment & Domain Configuration

1. Push the repository to GitHub/GitLab (never commit `.env.local` or `.data/`).
2. Import the project into [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` in Vercel Project Settings (`NEXT_PUBLIC_APP_URL`, Supabase keys, a strong 32+ char `SESSION_SECRET`, Stripe & PayHere keys, and `RESEND_API_KEY`).
4. **Custom Domain & HTTPS**:
   - Add your custom domain in Vercel **Settings → Domains** and configure DNS (`A` / `CNAME` records).
   - Vercel automatically provisions TLS/HTTPS certificates. Update `NEXT_PUBLIC_APP_URL` to your `https://` production domain so canonical URLs, Open Graph previews, and payment webhook URLs resolve over HTTPS.

---

## Troubleshooting

- **Google Fonts during `next build`**: `next/font/google` requires outbound HTTPS access to `fonts.googleapis.com` during production builds.
- **Local Store vs. Supabase Cloud**: Leaving `NEXT_PUBLIC_SUPABASE_URL` empty uses `.data/moments-magic-db.json` for local development; set all three Supabase env vars for production PostgreSQL + Storage.
- **Webhook Signature Errors**: Ensure `STRIPE_WEBHOOK_SECRET` and `PAYHERE_MERCHANT_SECRET` match your active sandbox/live dashboard without trailing whitespace.
