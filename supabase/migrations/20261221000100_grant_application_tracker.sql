-- Personal grant application tracker.
-- Additive and idempotent: preserves existing saved grant rows and adds tracker fields.
CREATE TABLE IF NOT EXISTS public.grant_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  grant_id uuid NOT NULL REFERENCES public.grants(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'saved',
  notes text,
  next_action text,
  next_action_date date,
  submitted_at timestamptz,
  follow_up_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, grant_id)
);

ALTER TABLE public.grant_applications
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS next_action text,
  ADD COLUMN IF NOT EXISTS next_action_date date,
  ADD COLUMN IF NOT EXISTS submitted_at timestamptz,
  ADD COLUMN IF NOT EXISTS follow_up_date date,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_grant_applications_user_status
  ON public.grant_applications(user_id, status);
CREATE INDEX IF NOT EXISTS idx_grant_applications_next_action
  ON public.grant_applications(user_id, next_action_date)
  WHERE next_action_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_grant_applications_follow_up
  ON public.grant_applications(user_id, follow_up_date)
  WHERE follow_up_date IS NOT NULL;

ALTER TABLE public.grant_applications ENABLE ROW LEVEL SECURITY;

-- Remove legacy policies on this personal tracker so permissive policies cannot
-- accidentally expose private application notes to other users.
DO $$
DECLARE policy_row record;
BEGIN
  FOR policy_row IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'grant_applications'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.grant_applications', policy_row.policyname);
  END LOOP;
END $$;

CREATE POLICY "Users can view own grant applications"
  ON public.grant_applications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can create own grant applications"
  ON public.grant_applications FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own grant applications"
  ON public.grant_applications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own grant applications"
  ON public.grant_applications FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.set_grant_application_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_grant_application_updated_at ON public.grant_applications;
CREATE TRIGGER trg_grant_application_updated_at
  BEFORE UPDATE ON public.grant_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_grant_application_updated_at();
