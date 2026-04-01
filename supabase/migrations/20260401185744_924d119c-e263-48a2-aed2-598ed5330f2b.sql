
CREATE TABLE public.grants (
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

CREATE POLICY "Anyone can view grants" ON public.grants
  FOR SELECT TO public USING (true);

CREATE POLICY "Admins can manage grants" ON public.grants
  FOR ALL TO public USING (has_role(auth.uid(), 'admin'::app_role));
