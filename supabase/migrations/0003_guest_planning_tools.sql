-- ==============================================================================
-- MOMENTS & MAGIC - PHASE 4: GUEST MANAGEMENT & PLANNING TOOLS
-- Migration: 0003_guest_planning_tools.sql
-- Safe, idempotent migration preserving all existing tables & customer data.
-- ==============================================================================

-- 1. GUEST RECORDS (Customer-isolated personalized guest lists & WhatsApp sharing)
CREATE TABLE IF NOT EXISTS public.guest_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  invitation_id UUID REFERENCES public.invitations(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Family' CHECK (category IN ('Family', 'Friends', 'VIP', 'Colleagues', 'Other')),
  phone TEXT,
  table_assignment TEXT,
  notes TEXT,
  personal_code TEXT NOT NULL DEFAULT encode(gen_random_bytes(4), 'hex'),
  shared_via_whatsapp BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guest_records_owner ON public.guest_records(owner_profile_id);
CREATE INDEX IF NOT EXISTS idx_guest_records_invitation ON public.guest_records(invitation_id);

DROP TRIGGER IF EXISTS trg_guest_records_updated_at ON public.guest_records;
CREATE TRIGGER trg_guest_records_updated_at
  BEFORE UPDATE ON public.guest_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.guest_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers manage own guests" ON public.guest_records;
CREATE POLICY "Customers manage own guests"
  ON public.guest_records
  FOR ALL
  TO authenticated
  USING (owner_profile_id = auth.uid())
  WITH CHECK (owner_profile_id = auth.uid());

-- 2. PLANNING ITEMS (Checklist, Budget & Vendor Management scoped per customer)
CREATE TABLE IF NOT EXISTS public.planning_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('checklist', 'budget', 'vendor')),
  title TEXT NOT NULL,
  category TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  actual_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  vendor_contact TEXT,
  due_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_planning_items_owner ON public.planning_items(owner_profile_id);
CREATE INDEX IF NOT EXISTS idx_planning_items_type ON public.planning_items(owner_profile_id, item_type);

DROP TRIGGER IF EXISTS trg_planning_items_updated_at ON public.planning_items;
CREATE TRIGGER trg_planning_items_updated_at
  BEFORE UPDATE ON public.planning_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.planning_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers manage own planning items" ON public.planning_items;
CREATE POLICY "Customers manage own planning items"
  ON public.planning_items
  FOR ALL
  TO authenticated
  USING (owner_profile_id = auth.uid())
  WITH CHECK (owner_profile_id = auth.uid());
