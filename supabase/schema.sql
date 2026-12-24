-- JYP-NATION ARCHIVE — Supabase PostgreSQL Schema & Row Level Security
-- Run this script in your Supabase project's SQL Editor.

-- 1. Public Contributor Profiles (Zero PII: emails stay isolated in auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  uid UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 60),
  photo_url TEXT NOT NULL DEFAULT '' CHECK (char_length(photo_url) <= 500),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0 AND xp <= 10000000),
  weekly_xp INTEGER NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0 AND weekly_xp <= 1000000),
  week_key TEXT NOT NULL DEFAULT '2026-W01' CHECK (week_key ~ '^[0-9]{4}-W[0-9]{2}$'),
  approved_edits INTEGER NOT NULL DEFAULT 0 CHECK (approved_edits >= 0 AND approved_edits <= 100000),
  songs_submitted INTEGER NOT NULL DEFAULT 0 CHECK (songs_submitted >= 0 AND songs_submitted <= 100000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Lyrics, Line Distributions & Translations Table (publicly readable by all visitors)
CREATE TABLE IF NOT EXISTS public.lyrics (
  song_id TEXT PRIMARY KEY CHECK (char_length(song_id) BETWEEN 1 AND 128),
  title_en TEXT NOT NULL CHECK (char_length(title_en) BETWEEN 1 AND 140),
  title_kr TEXT NOT NULL DEFAULT '' CHECK (char_length(title_kr) <= 140),
  album_id TEXT NOT NULL CHECK (char_length(album_id) BETWEEN 1 AND 100),
  album_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  album_title TEXT NOT NULL CHECK (char_length(album_title) BETWEEN 1 AND 140),
  track_number INTEGER CHECK (track_number IS NULL OR (track_number >= 0 AND track_number <= 999)),
  release_date TEXT NOT NULL DEFAULT '' CHECK (char_length(release_date) <= 40),
  year INTEGER CHECK (year IS NULL OR (year >= 2010 AND year <= 2100)),
  unit TEXT NOT NULL DEFAULT '' CHECK (char_length(unit) <= 100),
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  locked BOOLEAN NOT NULL DEFAULT FALSE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  view_count BIGINT NOT NULL DEFAULT 0 CHECK (view_count >= 0 AND view_count <= 1000000000),
  cover_url TEXT NOT NULL DEFAULT '' CHECK (char_length(cover_url) <= 500),
  spotify_url TEXT NOT NULL DEFAULT '' CHECK (char_length(spotify_url) <= 300),
  credits JSONB NOT NULL DEFAULT '{"writers":[],"producers":[]}'::jsonb,
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_by_uid UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  submitted_by_name TEXT NOT NULL DEFAULT '' CHECK (char_length(submitted_by_name) <= 60),
  updated_by_uid UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Community Moderation Queue (Proposed lyric edits, line distributions, translations & new songs)
CREATE TABLE IF NOT EXISTS public.edit_proposals (
  proposal_id TEXT PRIMARY KEY CHECK (char_length(proposal_id) BETWEEN 1 AND 128),
  type TEXT NOT NULL CHECK (type IN ('lyric_edit', 'new_song', 'credit_edit')),
  song_id TEXT NOT NULL CHECK (char_length(song_id) BETWEEN 1 AND 128),
  song_title TEXT NOT NULL CHECK (char_length(song_title) BETWEEN 1 AND 160),
  song_title_kr TEXT NOT NULL DEFAULT '' CHECK (char_length(song_title_kr) <= 140),
  album_id TEXT NOT NULL DEFAULT 'custom' CHECK (char_length(album_id) <= 100),
  album_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  album_title TEXT NOT NULL DEFAULT 'Community Submission' CHECK (char_length(album_title) <= 140),
  release_date TEXT NOT NULL DEFAULT '' CHECK (char_length(release_date) <= 40),
  unit TEXT NOT NULL DEFAULT '' CHECK (char_length(unit) <= 100),
  summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 1 AND 400),
  proposed_sections JSONB,
  proposed_credits JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  author_uid UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL CHECK (char_length(author_name) BETWEEN 1 AND 60),
  reviewer_uid UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_name TEXT CHECK (reviewer_name IS NULL OR char_length(reviewer_name) <= 60),
  review_note TEXT CHECK (review_note IS NULL OR char_length(review_note) <= 400),
  xp_awarded INTEGER NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0 AND xp_awarded <= 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Global Editable Site Configuration
CREATE TABLE IF NOT EXISTS public.site_config (
  config_id TEXT PRIMARY KEY CHECK (char_length(config_id) BETWEEN 1 AND 64),
  site_name TEXT NOT NULL CHECK (char_length(site_name) BETWEEN 1 AND 60),
  hero_kicker TEXT NOT NULL DEFAULT '' CHECK (char_length(hero_kicker) <= 120),
  hero_title TEXT NOT NULL DEFAULT '' CHECK (char_length(hero_title) <= 160),
  hero_subtitle TEXT NOT NULL DEFAULT '' CHECK (char_length(hero_subtitle) <= 400),
  announcement TEXT NOT NULL DEFAULT '' CHECK (char_length(announcement) <= 240),
  featured_song_id TEXT NOT NULL DEFAULT '' CHECK (char_length(featured_song_id) <= 128),
  footer_text TEXT NOT NULL DEFAULT '' CHECK (char_length(footer_text) <= 280),
  updated_by_uid UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_weekly_xp ON public.profiles (weekly_xp DESC);
CREATE INDEX IF NOT EXISTS idx_proposals_created_at ON public.edit_proposals (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_proposals_author ON public.edit_proposals (author_uid);

-- Role Helpers (SECURITY DEFINER avoids infinite recursion in RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    lower(auth.jwt() ->> 'email') = 'collin.hc.mak@gmail.com'
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.uid = auth.uid() AND p.role = 'admin'
    ),
    FALSE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_mod_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.uid = auth.uid() AND p.role IN ('admin', 'moderator')
    ),
    FALSE
  );
$$;

-- Trigger to enforce profile security & prevent self-escalation on UPDATE
CREATE OR REPLACE FUNCTION public.guard_profile_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  NEW.created_at = OLD.created_at;

  IF public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF public.is_mod_or_admin() AND OLD.role <> 'admin' THEN
    -- Moderators can adjust XP, weekly XP, week_key, approved_edits, songs_submitted for non-admins (never roles or names)
    NEW.role = OLD.role;
    NEW.display_name = OLD.display_name;
    NEW.photo_url = OLD.photo_url;
    RETURN NEW;
  END IF;

  IF auth.uid() = OLD.uid THEN
    -- Regular users can update only display_name and photo_url
    NEW.role = OLD.role;
    NEW.xp = OLD.xp;
    NEW.weekly_xp = OLD.weekly_xp;
    NEW.week_key = OLD.week_key;
    NEW.approved_edits = OLD.approved_edits;
    NEW.songs_submitted = OLD.songs_submitted;
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Unauthorized profile modification';
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_update ON public.profiles;
CREATE TRIGGER trg_guard_profile_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_update();

-- Safe View Counter RPC for authenticated visitors
CREATE OR REPLACE FUNCTION public.increment_song_view(
  p_song_id TEXT,
  p_title_en TEXT,
  p_title_kr TEXT,
  p_album_id TEXT,
  p_album_ids JSONB,
  p_album_title TEXT,
  p_release_date TEXT,
  p_unit TEXT
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  next_count BIGINT;
BEGIN
  INSERT INTO public.lyrics (
    song_id, title_en, title_kr, album_id, album_ids, album_title,
    release_date, unit, locked, completed, view_count, updated_at
  )
  VALUES (
    p_song_id, p_title_en, COALESCE(p_title_kr, ''), p_album_id, COALESCE(p_album_ids, '[]'::jsonb), p_album_title,
    COALESCE(p_release_date, ''), COALESCE(p_unit, ''), FALSE, FALSE, 1, NOW()
  )
  ON CONFLICT (song_id) DO UPDATE
    SET view_count = LEAST(1000000000, public.lyrics.view_count + 1),
        updated_at = NOW()
  RETURNING view_count INTO next_count;

  RETURN next_count;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_song_view(TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_song_view(TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT) TO authenticated;

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lyrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edit_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
DROP POLICY IF EXISTS "Profiles are publicly readable" ON public.profiles;
CREATE POLICY "Profiles are publicly readable" ON public.profiles
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
CREATE POLICY "Users can create own profile" ON public.profiles
  FOR INSERT WITH CHECK (
    auth.uid() = uid
    AND (
      public.is_admin()
      OR (role = 'user' AND xp = 0 AND weekly_xp = 0 AND approved_edits = 0 AND songs_submitted = 0)
    )
  );

DROP POLICY IF EXISTS "Profiles update by owner or staff" ON public.profiles;
CREATE POLICY "Profiles update by owner or staff" ON public.profiles
  FOR UPDATE USING (
    auth.uid() = uid OR public.is_mod_or_admin()
  );

DROP POLICY IF EXISTS "Admins delete profiles" ON public.profiles;
CREATE POLICY "Admins delete profiles" ON public.profiles
  FOR DELETE USING (public.is_admin());

-- Lyrics RLS (Public read for all visitors; Staff writes approved edits, line distributions, translations & custom songs)
DROP POLICY IF EXISTS "Lyrics are publicly readable" ON public.lyrics;
CREATE POLICY "Lyrics are publicly readable" ON public.lyrics
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Staff insert lyrics" ON public.lyrics;
CREATE POLICY "Staff insert lyrics" ON public.lyrics
  FOR INSERT WITH CHECK (public.is_mod_or_admin());

DROP POLICY IF EXISTS "Staff update lyrics" ON public.lyrics;
CREATE POLICY "Staff update lyrics" ON public.lyrics
  FOR UPDATE USING (public.is_mod_or_admin());

DROP POLICY IF EXISTS "Admins delete lyrics" ON public.lyrics;
CREATE POLICY "Admins delete lyrics" ON public.lyrics
  FOR DELETE USING (public.is_admin());

-- Edit Proposals RLS
DROP POLICY IF EXISTS "Read own or staff proposals" ON public.edit_proposals;
CREATE POLICY "Read own or staff proposals" ON public.edit_proposals
  FOR SELECT USING (public.is_mod_or_admin() OR auth.uid() = author_uid);

DROP POLICY IF EXISTS "Users create own proposals" ON public.edit_proposals;
CREATE POLICY "Users create own proposals" ON public.edit_proposals
  FOR INSERT WITH CHECK (
    auth.uid() = author_uid
    AND (public.is_admin() OR (status = 'pending' AND xp_awarded = 0))
  );

DROP POLICY IF EXISTS "Staff or pending author updates proposals" ON public.edit_proposals;
CREATE POLICY "Staff or pending author updates proposals" ON public.edit_proposals
  FOR UPDATE USING (
    public.is_admin()
    OR (public.is_mod_or_admin() AND status = 'pending')
    OR (auth.uid() = author_uid AND status = 'pending')
  );

DROP POLICY IF EXISTS "Admins or pending author deletes proposals" ON public.edit_proposals;
CREATE POLICY "Admins or pending author deletes proposals" ON public.edit_proposals
  FOR DELETE USING (
    public.is_admin() OR (auth.uid() = author_uid AND status = 'pending')
  );

-- Site Config RLS
DROP POLICY IF EXISTS "Site config publicly readable" ON public.site_config;
CREATE POLICY "Site config publicly readable" ON public.site_config
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins write site config" ON public.site_config;
CREATE POLICY "Admins write site config" ON public.site_config
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
