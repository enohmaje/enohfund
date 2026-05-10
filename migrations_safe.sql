-- ============================================================
-- migrations_safe.sql
-- All 13 migrations combined, safe to run on a non-empty database:
--   • CREATE TYPE        → DO $$ IF NOT EXISTS check
--   • CREATE TABLE       → IF NOT EXISTS
--   • CREATE POLICY      → DO $$ IF NOT EXISTS check
--   • CREATE INDEX       → IF NOT EXISTS (already idempotent)
--   • CREATE OR REPLACE FUNCTION / DROP TRIGGER IF EXISTS (already idempotent)
--   • INSERT INTO … ON CONFLICT DO NOTHING (already idempotent)
-- ============================================================

-- ============================================================
-- Migration 1: roles, supporters, payments, questions,
--              email_subscribers, updates, milestones
-- ============================================================

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_roles' AND policyname='Users can view their own roles') THEN
    CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_roles' AND policyname='Admins can manage all roles') THEN
    CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.supporters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    amount INTEGER NOT NULL DEFAULT 1000,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.supporters ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='supporters' AND policyname='Anyone can create supporters') THEN
    CREATE POLICY "Anyone can create supporters" ON public.supporters FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='supporters' AND policyname='Admins can view all supporters') THEN
    CREATE POLICY "Admins can view all supporters" ON public.supporters FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supporter_id UUID REFERENCES public.supporters(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL DEFAULT 1000,
    paystack_reference TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='payments' AND policyname='Anyone can create payments') THEN
    CREATE POLICY "Anyone can create payments" ON public.payments FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='payments' AND policyname='Anyone can update payment status') THEN
    CREATE POLICY "Anyone can update payment status" ON public.payments FOR UPDATE USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='payments' AND policyname='Admins can view all payments') THEN
    CREATE POLICY "Admins can view all payments" ON public.payments FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    interested_in_funding TEXT NOT NULL DEFAULT 'maybe',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='questions' AND policyname='Anyone can submit questions') THEN
    CREATE POLICY "Anyone can submit questions" ON public.questions FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='questions' AND policyname='Admins can view all questions') THEN
    CREATE POLICY "Admins can view all questions" ON public.questions FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.email_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.email_subscribers ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='email_subscribers' AND policyname='Anyone can subscribe') THEN
    CREATE POLICY "Anyone can subscribe" ON public.email_subscribers FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='email_subscribers' AND policyname='Admins can view subscribers') THEN
    CREATE POLICY "Admins can view subscribers" ON public.email_subscribers FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.updates ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='updates' AND policyname='Anyone can view updates') THEN
    CREATE POLICY "Anyone can view updates" ON public.updates FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='updates' AND policyname='Admins can manage updates') THEN
    CREATE POLICY "Admins can manage updates" ON public.updates FOR ALL USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'planned',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='milestones' AND policyname='Anyone can view milestones') THEN
    CREATE POLICY "Anyone can view milestones" ON public.milestones FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='milestones' AND policyname='Admins can manage milestones') THEN
    CREATE POLICY "Admins can manage milestones" ON public.milestones FOR ALL USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

-- ============================================================
-- Migration 2: builder_applications, funder_applications
-- ============================================================

CREATE TABLE IF NOT EXISTS public.builder_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  country TEXT NOT NULL,
  linkedin_twitter TEXT,
  what_building TEXT NOT NULL,
  proof_of_work TEXT,
  why_funding TEXT NOT NULL,
  monthly_income TEXT,
  what_would_build TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.builder_applications ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.funder_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  linkedin TEXT,
  how_heard TEXT,
  amount_interested INTEGER NOT NULL DEFAULT 1000,
  why_interested TEXT NOT NULL,
  open_to_call BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.funder_applications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_applications' AND policyname='Anyone can submit builder applications') THEN
    CREATE POLICY "Anyone can submit builder applications" ON public.builder_applications FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funder_applications' AND policyname='Anyone can submit funder applications') THEN
    CREATE POLICY "Anyone can submit funder applications" ON public.funder_applications FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_applications' AND policyname='Admins can manage builder applications') THEN
    CREATE POLICY "Admins can manage builder applications" ON public.builder_applications FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funder_applications' AND policyname='Admins can manage funder applications') THEN
    CREATE POLICY "Admins can manage funder applications" ON public.funder_applications FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

-- ============================================================
-- Migration 3: approved builder select policy
-- ============================================================

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_applications' AND policyname='Anyone can view approved builders') THEN
    CREATE POLICY "Anyone can view approved builders" ON public.builder_applications FOR SELECT USING (status = 'approved');
  END IF;
END $$;

-- ============================================================
-- Migration 4: grants table
-- ============================================================

CREATE TABLE IF NOT EXISTS public.grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  type text NOT NULL DEFAULT 'grant',
  organization text NOT NULL,
  description text NOT NULL,
  amount_min integer,
  amount_max integer,
  currency text NOT NULL DEFAULT 'USD',
  deadline timestamptz,
  eligibility text,
  countries text[] DEFAULT '{}',
  sectors text[] DEFAULT '{}',
  link text,
  is_rolling boolean NOT NULL DEFAULT false
);
ALTER TABLE public.grants ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='grants' AND policyname='Anyone can view grants') THEN
    CREATE POLICY "Anyone can view grants" ON public.grants FOR SELECT TO public USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='grants' AND policyname='Admins can manage grants') THEN
    CREATE POLICY "Admins can manage grants" ON public.grants FOR ALL TO public USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

-- ============================================================
-- Migration 5: builder_applications extra columns
-- ============================================================

ALTER TABLE public.builder_applications
  ADD COLUMN IF NOT EXISTS sector text DEFAULT null,
  ADD COLUMN IF NOT EXISTS funding_path text DEFAULT null,
  ADD COLUMN IF NOT EXISTS score integer DEFAULT 0;

-- ============================================================
-- Migration 6: builder_updates, funding_commitments
-- ============================================================

CREATE TABLE IF NOT EXISTS public.builder_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  builder_application_id UUID NOT NULL REFERENCES public.builder_applications(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.builder_updates ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_updates' AND policyname='Anyone can view builder updates') THEN
    CREATE POLICY "Anyone can view builder updates" ON public.builder_updates FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_updates' AND policyname='Users can create own updates') THEN
    CREATE POLICY "Users can create own updates" ON public.builder_updates FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_updates' AND policyname='Users can delete own updates') THEN
    CREATE POLICY "Users can delete own updates" ON public.builder_updates FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.funding_commitments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funder_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  builder_application_id UUID NOT NULL REFERENCES public.builder_applications(id) ON DELETE CASCADE,
  funding_path TEXT NOT NULL CHECK (funding_path IN ('fund_and_grow', 'income_share', 'first_refusal')),
  amount INTEGER NOT NULL DEFAULT 1000,
  status TEXT NOT NULL DEFAULT 'committed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.funding_commitments ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funding_commitments' AND policyname='Anyone can view funding commitments') THEN
    CREATE POLICY "Anyone can view funding commitments" ON public.funding_commitments FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funding_commitments' AND policyname='Authenticated users can create commitments') THEN
    CREATE POLICY "Authenticated users can create commitments" ON public.funding_commitments FOR INSERT TO authenticated WITH CHECK (auth.uid() = funder_user_id);
  END IF;
END $$;

ALTER PUBLICATION supabase_realtime ADD TABLE public.builder_updates;

-- ============================================================
-- Migration 7: notifications table
-- ============================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='notifications' AND policyname='Anyone can insert notifications') THEN
    CREATE POLICY "Anyone can insert notifications" ON public.notifications FOR INSERT WITH CHECK (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='notifications' AND policyname='Anyone can view notifications') THEN
    CREATE POLICY "Anyone can view notifications" ON public.notifications FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='notifications' AND policyname='Anyone can update notifications') THEN
    CREATE POLICY "Anyone can update notifications" ON public.notifications FOR UPDATE USING (true);
  END IF;
END $$;

-- ============================================================
-- Migration 8: user own-application policies
-- ============================================================

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_applications' AND policyname='Users can view own builder applications') THEN
    CREATE POLICY "Users can view own builder applications"
      ON public.builder_applications FOR SELECT TO authenticated
      USING (email = auth.jwt()->>'email');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_applications' AND policyname='Users can update own builder applications') THEN
    CREATE POLICY "Users can update own builder applications"
      ON public.builder_applications FOR UPDATE TO authenticated
      USING (email = auth.jwt()->>'email')
      WITH CHECK (email = auth.jwt()->>'email');
  END IF;
END $$;

-- ============================================================
-- Migration 9: funder_preferences table
-- ============================================================

CREATE TABLE IF NOT EXISTS public.funder_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  sectors text[] DEFAULT '{}',
  countries text[] DEFAULT '{}',
  funding_paths text[] DEFAULT '{}',
  min_score integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);
ALTER TABLE public.funder_preferences ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funder_preferences' AND policyname='Users can view own preferences') THEN
    CREATE POLICY "Users can view own preferences" ON public.funder_preferences FOR SELECT TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funder_preferences' AND policyname='Users can insert own preferences') THEN
    CREATE POLICY "Users can insert own preferences" ON public.funder_preferences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funder_preferences' AND policyname='Users can update own preferences') THEN
    CREATE POLICY "Users can update own preferences" ON public.funder_preferences FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- ============================================================
-- Migration 10: avatar_url column + avatars storage bucket
-- ============================================================

ALTER TABLE public.builder_applications ADD COLUMN IF NOT EXISTS avatar_url text;

INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true)
  ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Anyone can view avatars') THEN
    CREATE POLICY "Anyone can view avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Authenticated users can upload avatars') THEN
    CREATE POLICY "Authenticated users can upload avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can update own avatars') THEN
    CREATE POLICY "Users can update own avatars" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can delete own avatars') THEN
    CREATE POLICY "Users can delete own avatars" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'avatars');
  END IF;
END $$;

-- ============================================================
-- Migration 11: auto-approve builders + update own updates policy
-- ============================================================

ALTER TABLE public.builder_applications ALTER COLUMN status SET DEFAULT 'approved';
UPDATE public.builder_applications SET status = 'approved' WHERE status = 'pending';

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_updates' AND policyname='Users can update own updates') THEN
    CREATE POLICY "Users can update own updates"
      ON public.builder_updates FOR UPDATE TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- ============================================================
-- Migration 12: image_url on updates, revisions table,
--               revision trigger, update-images storage bucket
-- ============================================================

ALTER TABLE public.builder_updates ADD COLUMN IF NOT EXISTS image_url text;

CREATE TABLE IF NOT EXISTS public.builder_update_revisions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  update_id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_builder_update_revisions_update_id
  ON public.builder_update_revisions(update_id, created_at DESC);

ALTER TABLE public.builder_update_revisions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_update_revisions' AND policyname='Anyone can view update revisions') THEN
    CREATE POLICY "Anyone can view update revisions" ON public.builder_update_revisions FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='builder_update_revisions' AND policyname='Owners can insert their own revisions') THEN
    CREATE POLICY "Owners can insert their own revisions" ON public.builder_update_revisions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.log_builder_update_revision()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (OLD.title IS DISTINCT FROM NEW.title)
     OR (OLD.content IS DISTINCT FROM NEW.content)
     OR (OLD.image_url IS DISTINCT FROM NEW.image_url) THEN
    INSERT INTO public.builder_update_revisions (update_id, user_id, title, content, image_url)
    VALUES (OLD.id, OLD.user_id, OLD.title, OLD.content, OLD.image_url);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_builder_update_revision ON public.builder_updates;
CREATE TRIGGER trg_builder_update_revision
  BEFORE UPDATE ON public.builder_updates
  FOR EACH ROW EXECUTE FUNCTION public.log_builder_update_revision();

INSERT INTO storage.buckets (id, name, public) VALUES ('update-images', 'update-images', true)
  ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Public can view update images') THEN
    CREATE POLICY "Public can view update images" ON storage.objects FOR SELECT USING (bucket_id = 'update-images');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Authenticated users can upload to their folder') THEN
    CREATE POLICY "Authenticated users can upload to their folder" ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'update-images' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can update their own update images') THEN
    CREATE POLICY "Users can update their own update images" ON storage.objects FOR UPDATE TO authenticated
      USING (bucket_id = 'update-images' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can delete their own update images') THEN
    CREATE POLICY "Users can delete their own update images" ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'update-images' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

-- ============================================================
-- Migration 13: Stripe columns on funding_commitments
-- ============================================================

ALTER TABLE public.funding_commitments
  ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS stripe_checkout_session_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS platform_fee INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'usd';

CREATE INDEX IF NOT EXISTS idx_funding_commitments_pi ON public.funding_commitments(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_funding_commitments_cs ON public.funding_commitments(stripe_checkout_session_id);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='funding_commitments' AND policyname='Service can update commitments') THEN
    CREATE POLICY "Service can update commitments"
      ON public.funding_commitments FOR UPDATE USING (true) WITH CHECK (true);
  END IF;
END $$;
