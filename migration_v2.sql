-- ============================================================
-- Wedding Management App — Migration V2
-- New tables for: Budget, Timeline, Vendors, Check-ins, E-invitations
-- ============================================================
-- Run this script in Supabase SQL Editor AFTER init_schema.sql
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. NEW ENUMS
-- ────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'budget_category') THEN
    CREATE TYPE public.budget_category AS ENUM (
      'venue', 'catering', 'photography', 'decoration',
      'attire', 'music', 'transport', 'gifts', 'other'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'timeline_status') THEN
    CREATE TYPE public.timeline_status AS ENUM ('pending', 'in_progress', 'done');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vendor_category') THEN
    CREATE TYPE public.vendor_category AS ENUM (
      'venue', 'catering', 'photography', 'decoration',
      'attire', 'makeup', 'music', 'transport', 'other'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invitation_status') THEN
    CREATE TYPE public.invitation_status AS ENUM ('draft', 'sent', 'opened', 'responded');
  END IF;
END
$$;

-- ────────────────────────────────────────────────────────────
-- 2. ADD COLUMNS TO EXISTING TABLES
-- ────────────────────────────────────────────────────────────

-- guests: add email, group_name, plus_ones, checked_in fields
ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS group_name TEXT;
ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS plus_ones INT NOT NULL DEFAULT 0;
ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS checked_in BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ;

-- weddings: add total_budget field
ALTER TABLE public.weddings ADD COLUMN IF NOT EXISTS total_budget DECIMAL(15,2) DEFAULT 0;

-- ────────────────────────────────────────────────────────────
-- 3. NEW TABLES
-- ────────────────────────────────────────────────────────────

-- 3a. budget_items — track expenses per wedding
CREATE TABLE IF NOT EXISTS public.budget_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id      UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  category        public.budget_category NOT NULL DEFAULT 'other',
  item_name       TEXT NOT NULL,
  estimated_cost  DECIMAL(15,2) NOT NULL DEFAULT 0,
  actual_cost     DECIMAL(15,2) DEFAULT 0,
  paid            BOOLEAN NOT NULL DEFAULT false,
  due_date        DATE,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.budget_items IS 'Budget line items for wedding expense tracking.';
CREATE INDEX IF NOT EXISTS idx_budget_items_wedding_id ON public.budget_items(wedding_id);

-- 3b. timeline_events — day-of schedule and logistics
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id      UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  event_time      TIMESTAMPTZ NOT NULL,
  title           TEXT NOT NULL,
  description     TEXT,
  status          public.timeline_status NOT NULL DEFAULT 'pending',
  assigned_to     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.timeline_events IS 'Timeline events and logistics for the wedding day.';
CREATE INDEX IF NOT EXISTS idx_timeline_events_wedding_id ON public.timeline_events(wedding_id);

-- 3c. vendors — CRM for wedding service providers
CREATE TABLE IF NOT EXISTS public.vendors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id      UUID REFERENCES public.weddings(id) ON DELETE SET NULL,
  category        public.vendor_category NOT NULL DEFAULT 'other',
  name            TEXT NOT NULL,
  contact_person  TEXT,
  phone           TEXT,
  email           TEXT,
  address         TEXT,
  contract_amount DECIMAL(15,2) DEFAULT 0,
  notes           TEXT,
  created_by      UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.vendors IS 'Vendor/partner directory for wedding services.';
CREATE INDEX IF NOT EXISTS idx_vendors_wedding_id ON public.vendors(wedding_id);
CREATE INDEX IF NOT EXISTS idx_vendors_created_by ON public.vendors(created_by);

-- 3d. check_ins — QR code check-in log
CREATE TABLE IF NOT EXISTS public.check_ins (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_id        UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  wedding_id      UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  checked_in_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  checked_in_by   TEXT
);

COMMENT ON TABLE public.check_ins IS 'Check-in log from QR code scanning.';
CREATE INDEX IF NOT EXISTS idx_check_ins_wedding_id ON public.check_ins(wedding_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_guest_id ON public.check_ins(guest_id);

-- 3e. e_invitations — electronic wedding invitations
CREATE TABLE IF NOT EXISTS public.e_invitations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_id        UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  wedding_id      UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  invite_token    TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  status          public.invitation_status NOT NULL DEFAULT 'draft',
  sent_at         TIMESTAMPTZ,
  opened_at       TIMESTAMPTZ,
  responded_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.e_invitations IS 'Electronic invitation tracking per guest.';
CREATE INDEX IF NOT EXISTS idx_e_invitations_wedding_id ON public.e_invitations(wedding_id);
CREATE INDEX IF NOT EXISTS idx_e_invitations_guest_id ON public.e_invitations(guest_id);
CREATE INDEX IF NOT EXISTS idx_e_invitations_token ON public.e_invitations(invite_token);

-- ────────────────────────────────────────────────────────────
-- 4. TRIGGERS (updated_at)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE TRIGGER set_updated_at_budget_items
  BEFORE UPDATE ON public.budget_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_updated_at_timeline_events
  BEFORE UPDATE ON public.timeline_events
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_updated_at_vendors
  BEFORE UPDATE ON public.vendors
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ────────────────────────────────────────────────────────────
-- 5. ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────

-- Enable RLS
ALTER TABLE public.budget_items    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.e_invitations   ENABLE ROW LEVEL SECURITY;

-- ── BUDGET_ITEMS ────────────────────────────────────────────
CREATE POLICY "admin_all_budget" ON public.budget_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "couple_select_own_budget" ON public.budget_items
  FOR SELECT USING (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_insert_own_budget" ON public.budget_items
  FOR INSERT WITH CHECK (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_update_own_budget" ON public.budget_items
  FOR UPDATE USING (public.is_wedding_owner(wedding_id))
  WITH CHECK (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_delete_own_budget" ON public.budget_items
  FOR DELETE USING (public.is_wedding_owner(wedding_id));

-- ── TIMELINE_EVENTS ─────────────────────────────────────────
CREATE POLICY "admin_all_timeline" ON public.timeline_events
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "couple_select_own_timeline" ON public.timeline_events
  FOR SELECT USING (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_insert_own_timeline" ON public.timeline_events
  FOR INSERT WITH CHECK (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_update_own_timeline" ON public.timeline_events
  FOR UPDATE USING (public.is_wedding_owner(wedding_id))
  WITH CHECK (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_delete_own_timeline" ON public.timeline_events
  FOR DELETE USING (public.is_wedding_owner(wedding_id));

-- ── VENDORS ─────────────────────────────────────────────────
CREATE POLICY "admin_all_vendors" ON public.vendors
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "couple_select_own_vendors" ON public.vendors
  FOR SELECT USING (
    created_by = auth.uid() OR public.is_wedding_owner(COALESCE(wedding_id, '00000000-0000-0000-0000-000000000000'::uuid))
  );
CREATE POLICY "couple_insert_own_vendors" ON public.vendors
  FOR INSERT WITH CHECK (created_by = auth.uid());
CREATE POLICY "couple_update_own_vendors" ON public.vendors
  FOR UPDATE USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());
CREATE POLICY "couple_delete_own_vendors" ON public.vendors
  FOR DELETE USING (created_by = auth.uid());

-- ── CHECK_INS ───────────────────────────────────────────────
CREATE POLICY "admin_all_checkins" ON public.check_ins
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "couple_select_own_checkins" ON public.check_ins
  FOR SELECT USING (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_insert_own_checkins" ON public.check_ins
  FOR INSERT WITH CHECK (public.is_wedding_owner(wedding_id));

-- ── E_INVITATIONS ───────────────────────────────────────────
CREATE POLICY "admin_all_invitations" ON public.e_invitations
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "couple_select_own_invitations" ON public.e_invitations
  FOR SELECT USING (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_insert_own_invitations" ON public.e_invitations
  FOR INSERT WITH CHECK (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_update_own_invitations" ON public.e_invitations
  FOR UPDATE USING (public.is_wedding_owner(wedding_id))
  WITH CHECK (public.is_wedding_owner(wedding_id));
CREATE POLICY "couple_delete_own_invitations" ON public.e_invitations
  FOR DELETE USING (public.is_wedding_owner(wedding_id));

-- Allow public access to invitations by token (for RSVP form)
CREATE POLICY "public_read_invitation_by_token" ON public.e_invitations
  FOR SELECT USING (true);

-- ────────────────────────────────────────────────────────────
-- 6. DONE
-- ────────────────────────────────────────────────────────────
-- Run this entire script in Supabase SQL Editor.
-- After running, go back to the app and continue development.
-- ============================================================
