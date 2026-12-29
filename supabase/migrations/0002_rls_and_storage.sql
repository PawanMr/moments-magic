-- ==============================================================================
-- MOMENTS & MAGIC - ROW LEVEL SECURITY & STORAGE POLICIES
-- Migration: 0002_rls_and_storage.sql
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.admin_users au
    JOIN public.profiles p ON p.id = au.profile_id
    WHERE au.profile_id = auth.uid()
      AND au.is_active = TRUE
      AND p.role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Schema & table grants (row-level access remains strictly enforced by RLS policies below)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.template_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitation_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins manage profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- CUSTOMERS
CREATE POLICY "Customers read own record" ON public.customers
  FOR SELECT USING (profile_id = auth.uid() OR public.is_admin());
CREATE POLICY "Customers update own record" ON public.customers
  FOR UPDATE USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());
CREATE POLICY "Admins manage customers" ON public.customers
  FOR ALL USING (public.is_admin());

-- ADMIN USERS (Admins only)
CREATE POLICY "Admins read admin_users" ON public.admin_users
  FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins manage admin_users" ON public.admin_users
  FOR ALL USING (public.is_admin());

-- PUBLIC CATALOG TABLES (Categories, Templates, Assets, Packages, FAQs, Site Settings)
CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read active templates" ON public.templates
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage templates" ON public.templates
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read template assets" ON public.template_assets
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage template assets" ON public.template_assets
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read active packages" ON public.packages
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage packages" ON public.packages
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read active faqs" ON public.faqs
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admins manage faqs" ON public.faqs
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read site settings" ON public.site_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage site settings" ON public.site_settings
  FOR ALL USING (public.is_admin());

-- ORDERS (Customers see own orders; admins see all; creation handled via verified server route)
CREATE POLICY "Customers read own orders" ON public.orders
  FOR SELECT USING (profile_id = auth.uid() OR public.is_admin());
CREATE POLICY "Authenticated users create own orders" ON public.orders
  FOR INSERT WITH CHECK (
    (profile_id IS NULL OR profile_id = auth.uid() OR public.is_admin())
    AND (public.is_admin() OR (status = 'Pending' AND payment_status = 'pending'))
  );
CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL USING (public.is_admin());

CREATE POLICY "Read own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admins manage order items" ON public.order_items
  FOR ALL USING (public.is_admin());

CREATE POLICY "Read own order uploads" ON public.order_uploads
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admins manage order uploads" ON public.order_uploads
  FOR ALL USING (public.is_admin());

-- INVITATIONS (Published invitations are publicly readable by URL slug; drafts restricted to owner & admin)
CREATE POLICY "Public read published invitations" ON public.invitations
  FOR SELECT USING (
    status = 'published'
    OR public.is_admin()
    OR EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.profile_id = auth.uid())
  );
CREATE POLICY "Admins manage invitations" ON public.invitations
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read assets of published invitations" ON public.invitation_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.id = invitation_id AND (i.status = 'published' OR public.is_admin())
    )
  );
CREATE POLICY "Admins manage invitation assets" ON public.invitation_assets
  FOR ALL USING (public.is_admin());

-- RSVPS (Guests can insert for published invitations; ONLY admins can read guest emails/lists)
CREATE POLICY "Guests submit rsvp to published invitations" ON public.rsvps
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.invitations i WHERE i.id = invitation_id AND i.status = 'published')
  );
CREATE POLICY "Admins read and manage rsvps" ON public.rsvps
  FOR ALL USING (public.is_admin());

-- PAYMENTS
CREATE POLICY "Customers read own payments" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL USING (public.is_admin());

-- REVISIONS
CREATE POLICY "Customers read own revisions" ON public.revisions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Customers request revisions on own orders" ON public.revisions
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.profile_id = auth.uid())
  );
CREATE POLICY "Admins manage revisions" ON public.revisions
  FOR ALL USING (public.is_admin());

-- NOTIFICATIONS
CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT USING (recipient_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users mark own notifications read" ON public.notifications
  FOR UPDATE USING (recipient_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins manage notifications" ON public.notifications
  FOR ALL USING (public.is_admin());

-- STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('template-covers', 'template-covers', TRUE),
  ('invitation-media', 'invitation-media', TRUE),
  ('order-uploads', 'order-uploads', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read template covers" ON storage.objects
  FOR SELECT USING (bucket_id IN ('template-covers', 'invitation-media'));
CREATE POLICY "Admins upload media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id IN ('template-covers', 'invitation-media', 'order-uploads') AND public.is_admin());
CREATE POLICY "Admins read all storage" ON storage.objects
  FOR SELECT USING (public.is_admin());
