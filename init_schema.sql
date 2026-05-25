-- ============================================================
-- Wedding Management Application — Supabase Database Schema
-- Generated: 2025-05-25
-- ============================================================
-- Run this entire script in the Supabase SQL Editor (or via
-- psql / supabase db push) to bootstrap the database.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 0. EXTENSIONS
-- ────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- 1. CUSTOM TYPES / ENUMS
-- ────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE public.user_role AS ENUM ('admin', 'couple');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rsvp_status') THEN
    CREATE TYPE public.rsvp_status AS ENUM ('pending', 'accepted', 'declined');
  END IF;
END
$$;

-- ────────────────────────────────────────────────────────────
-- 2. TABLES
-- ────────────────────────────────────────────────────────────

-- 2a. users — extends auth.users with an application role
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        public.user_role NOT NULL DEFAULT 'couple',
  full_name   TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.users IS 'Application-level user profile extending auth.users.';

-- 2b. weddings
CREATE TABLE IF NOT EXISTS public.weddings (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  groom_name    TEXT NOT NULL,
  bride_name    TEXT NOT NULL,
  wedding_date  DATE,
  venue         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.weddings IS 'Each row represents one wedding owned by a couple.';
CREATE INDEX IF NOT EXISTS idx_weddings_couple_id ON public.weddings(couple_id);

-- 2c. guests
CREATE TABLE IF NOT EXISTS public.guests (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id    UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  phone         TEXT,
  rsvp_status   public.rsvp_status NOT NULL DEFAULT 'pending',
  dietary_note  TEXT,
  qr_code_url   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.guests IS 'Guest list per wedding.';
CREATE INDEX IF NOT EXISTS idx_guests_wedding_id ON public.guests(wedding_id);

-- 2d. tables (seating tables at the venue)
CREATE TABLE IF NOT EXISTS public.tables (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id    UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  table_name    TEXT NOT NULL,
  capacity      INT NOT NULL DEFAULT 10 CHECK (capacity > 0),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.tables IS 'Physical tables at a wedding venue.';
CREATE INDEX IF NOT EXISTS idx_tables_wedding_id ON public.tables(wedding_id);

-- 2e. guest_seatings (many-to-many between guests and tables)
CREATE TABLE IF NOT EXISTS public.guest_seatings (
  guest_id    UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  table_id    UUID NOT NULL REFERENCES public.tables(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (guest_id, table_id)
);

COMMENT ON TABLE public.guest_seatings IS 'Links guests to their assigned table.';
CREATE INDEX IF NOT EXISTS idx_guest_seatings_table_id ON public.guest_seatings(table_id);

-- ────────────────────────────────────────────────────────────
-- 3. HELPER FUNCTIONS
-- ────────────────────────────────────────────────────────────

-- 3a. Retrieve the current user's role from public.users
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- 3b. Check if the current user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 3c. Check if the current user owns a given wedding
CREATE OR REPLACE FUNCTION public.is_wedding_owner(w_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.weddings WHERE id = w_id AND couple_id = auth.uid()
  );
$$;

-- 3d. Auto-update updated_at on row modification
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3e. Auto-create a public.users row when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
  );
  RETURN NEW;
END;
$$;

-- ────────────────────────────────────────────────────────────
-- 4. TRIGGERS
-- ────────────────────────────────────────────────────────────

-- updated_at triggers
CREATE OR REPLACE TRIGGER set_updated_at_users
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_updated_at_weddings
  BEFORE UPDATE ON public.weddings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_updated_at_guests
  BEFORE UPDATE ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_updated_at_tables
  BEFORE UPDATE ON public.tables
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ────────────────────────────────────────────────────────────
-- 5. ROW LEVEL SECURITY (RLS)
-- ────────────────────────────────────────────────────────────

-- Enable RLS on every table
ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tables         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_seatings ENABLE ROW LEVEL SECURITY;

-- ── 5a. USERS ──────────────────────────────────────────────

-- Admin: full access
CREATE POLICY "admin_select_users" ON public.users
  FOR SELECT USING (public.is_admin());

CREATE POLICY "admin_insert_users" ON public.users
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_users" ON public.users
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_users" ON public.users
  FOR DELETE USING (public.is_admin());

-- Couple: can read and update only their own profile
CREATE POLICY "couple_select_own_user" ON public.users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "couple_update_own_user" ON public.users
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ── 5b. WEDDINGS ───────────────────────────────────────────

-- Admin: full access
CREATE POLICY "admin_select_weddings" ON public.weddings
  FOR SELECT USING (public.is_admin());

CREATE POLICY "admin_insert_weddings" ON public.weddings
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_weddings" ON public.weddings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_weddings" ON public.weddings
  FOR DELETE USING (public.is_admin());

-- Couple: CRUD only on their own weddings
CREATE POLICY "couple_select_own_weddings" ON public.weddings
  FOR SELECT USING (couple_id = auth.uid());

CREATE POLICY "couple_insert_own_weddings" ON public.weddings
  FOR INSERT WITH CHECK (couple_id = auth.uid());

CREATE POLICY "couple_update_own_weddings" ON public.weddings
  FOR UPDATE USING (couple_id = auth.uid()) WITH CHECK (couple_id = auth.uid());

CREATE POLICY "couple_delete_own_weddings" ON public.weddings
  FOR DELETE USING (couple_id = auth.uid());

-- ── 5c. GUESTS ─────────────────────────────────────────────

-- Admin: full access
CREATE POLICY "admin_select_guests" ON public.guests
  FOR SELECT USING (public.is_admin());

CREATE POLICY "admin_insert_guests" ON public.guests
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_guests" ON public.guests
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_guests" ON public.guests
  FOR DELETE USING (public.is_admin());

-- Couple: CRUD on guests belonging to their own weddings
CREATE POLICY "couple_select_own_guests" ON public.guests
  FOR SELECT USING (public.is_wedding_owner(wedding_id));

CREATE POLICY "couple_insert_own_guests" ON public.guests
  FOR INSERT WITH CHECK (public.is_wedding_owner(wedding_id));

CREATE POLICY "couple_update_own_guests" ON public.guests
  FOR UPDATE USING (public.is_wedding_owner(wedding_id))
  WITH CHECK (public.is_wedding_owner(wedding_id));

CREATE POLICY "couple_delete_own_guests" ON public.guests
  FOR DELETE USING (public.is_wedding_owner(wedding_id));

-- ── 5d. TABLES ─────────────────────────────────────────────

-- Admin: full access
CREATE POLICY "admin_select_tables" ON public.tables
  FOR SELECT USING (public.is_admin());

CREATE POLICY "admin_insert_tables" ON public.tables
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_tables" ON public.tables
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_tables" ON public.tables
  FOR DELETE USING (public.is_admin());

-- Couple: CRUD on tables belonging to their own weddings
CREATE POLICY "couple_select_own_tables" ON public.tables
  FOR SELECT USING (public.is_wedding_owner(wedding_id));

CREATE POLICY "couple_insert_own_tables" ON public.tables
  FOR INSERT WITH CHECK (public.is_wedding_owner(wedding_id));

CREATE POLICY "couple_update_own_tables" ON public.tables
  FOR UPDATE USING (public.is_wedding_owner(wedding_id))
  WITH CHECK (public.is_wedding_owner(wedding_id));

CREATE POLICY "couple_delete_own_tables" ON public.tables
  FOR DELETE USING (public.is_wedding_owner(wedding_id));

-- ── 5e. GUEST_SEATINGS ────────────────────────────────────

-- Admin: full access
CREATE POLICY "admin_select_guest_seatings" ON public.guest_seatings
  FOR SELECT USING (public.is_admin());

CREATE POLICY "admin_insert_guest_seatings" ON public.guest_seatings
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_guest_seatings" ON public.guest_seatings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_guest_seatings" ON public.guest_seatings
  FOR DELETE USING (public.is_admin());

-- Couple: CRUD on seatings where the guest belongs to one of their weddings
CREATE POLICY "couple_select_own_seatings" ON public.guest_seatings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.guests g
      JOIN public.weddings w ON w.id = g.wedding_id
      WHERE g.id = guest_seatings.guest_id
        AND w.couple_id = auth.uid()
    )
  );

CREATE POLICY "couple_insert_own_seatings" ON public.guest_seatings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.guests g
      JOIN public.weddings w ON w.id = g.wedding_id
      WHERE g.id = guest_seatings.guest_id
        AND w.couple_id = auth.uid()
    )
  );

CREATE POLICY "couple_update_own_seatings" ON public.guest_seatings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.guests g
      JOIN public.weddings w ON w.id = g.wedding_id
      WHERE g.id = guest_seatings.guest_id
        AND w.couple_id = auth.uid()
    )
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.guests g
      JOIN public.weddings w ON w.id = g.wedding_id
      WHERE g.id = guest_seatings.guest_id
        AND w.couple_id = auth.uid()
    )
  );

CREATE POLICY "couple_delete_own_seatings" ON public.guest_seatings
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.guests g
      JOIN public.weddings w ON w.id = g.wedding_id
      WHERE g.id = guest_seatings.guest_id
        AND w.couple_id = auth.uid()
    )
  );

-- ────────────────────────────────────────────────────────────
-- 6. DONE
-- ────────────────────────────────────────────────────────────
-- Paste this entire script into the Supabase SQL Editor and
-- click "Run" to bootstrap the database.
-- ============================================================
