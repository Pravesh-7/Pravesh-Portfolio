-- ============================================================================
-- Migration: 001_initial_schema.sql
-- Description: Creates portfolio tables (contact_messages, projects, admin_users)
--              with triggers, indexes, and strict Row Level Security (RLS).
-- Target: Supabase PostgreSQL
-- ============================================================================

-- Ensure pgcrypto is available for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1.1 contact_messages: stores inquiries submitted via the portfolio contact form
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(btrim(name)) >= 2),
  email TEXT NOT NULL CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  subject TEXT,
  message TEXT NOT NULL CHECK (char_length(btrim(message)) >= 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.2 projects: stores dynamic portfolio project entries
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) >= 2),
  description TEXT NOT NULL CHECK (char_length(btrim(description)) >= 10),
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT,
  live_url TEXT,
  image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.3 admin_users: maps authorized Supabase Auth users allowed to manage portfolio data
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ============================================================================
-- 2. INDEXES & TRIGGERS
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON public.contact_messages (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_projects_published_created_at
  ON public.projects (is_published, created_at DESC);

-- Automatically maintain projects.updated_at on row updates
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_projects_set_updated_at ON public.projects;
CREATE TRIGGER trg_projects_set_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function to check whether the current authenticated user is an admin.
-- SECURITY DEFINER prevents recursive RLS evaluation when querying admin_users.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ----------------------------------------------------------------------------
-- 3.1 contact_messages RLS Policies
-- - Anonymous & authenticated visitors may INSERT validated contact messages.
-- - Anonymous visitors CANNOT SELECT, UPDATE, or DELETE any contact messages.
-- - Only authenticated admins may read or delete contact messages.
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Allow public contact message submission" ON public.contact_messages;
CREATE POLICY "Allow public contact message submission"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(btrim(name)) >= 2
    AND email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'
    AND char_length(btrim(message)) >= 10
  );

DROP POLICY IF EXISTS "Allow admins to read contact messages" ON public.contact_messages;
CREATE POLICY "Allow admins to read contact messages"
  ON public.contact_messages
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Allow admins to delete contact messages" ON public.contact_messages;
CREATE POLICY "Allow admins to delete contact messages"
  ON public.contact_messages
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3.2 projects RLS Policies
-- - Public visitors (anon & authenticated) may only read published projects.
-- - Only authenticated admins may read unpublished projects or create/update/delete.
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Allow public read access to published projects" ON public.projects;
CREATE POLICY "Allow public read access to published projects"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS "Allow admins to read all projects" ON public.projects;
CREATE POLICY "Allow admins to read all projects"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Allow admins to insert projects" ON public.projects;
CREATE POLICY "Allow admins to insert projects"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Allow admins to update projects" ON public.projects;
CREATE POLICY "Allow admins to update projects"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Allow admins to delete projects" ON public.projects;
CREATE POLICY "Allow admins to delete projects"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3.3 admin_users RLS Policies
-- - Admin profiles must NOT be publicly readable.
-- - Authenticated users can only view their own admin row if present.
-- - Inserts/updates/deletes are restricted to service_role / SQL Editor.
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Allow admin to read own profile" ON public.admin_users;
CREATE POLICY "Allow admin to read own profile"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
