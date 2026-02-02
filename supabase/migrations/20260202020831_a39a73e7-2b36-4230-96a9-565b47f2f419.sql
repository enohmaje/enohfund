-- Create builders application table
CREATE TABLE public.builder_applications (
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

-- Create funders application table
CREATE TABLE public.funder_applications (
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

-- Enable RLS on both tables
ALTER TABLE public.builder_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funder_applications ENABLE ROW LEVEL SECURITY;

-- Anyone can submit applications
CREATE POLICY "Anyone can submit builder applications"
ON public.builder_applications
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can submit funder applications"
ON public.funder_applications
FOR INSERT
WITH CHECK (true);

-- Admins can view and manage all applications
CREATE POLICY "Admins can manage builder applications"
ON public.builder_applications
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage funder applications"
ON public.funder_applications
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));