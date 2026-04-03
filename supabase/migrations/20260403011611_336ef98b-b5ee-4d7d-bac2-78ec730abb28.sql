
-- Builder updates table (builders post progress updates)
CREATE TABLE public.builder_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  builder_application_id UUID NOT NULL REFERENCES public.builder_applications(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.builder_updates ENABLE ROW LEVEL SECURITY;

-- Anyone can view updates for approved builders
CREATE POLICY "Anyone can view builder updates" ON public.builder_updates
  FOR SELECT USING (true);

-- Users can create their own updates
CREATE POLICY "Users can create own updates" ON public.builder_updates
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own updates
CREATE POLICY "Users can delete own updates" ON public.builder_updates
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Funding commitments table
CREATE TABLE public.funding_commitments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funder_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  builder_application_id UUID NOT NULL REFERENCES public.builder_applications(id) ON DELETE CASCADE,
  funding_path TEXT NOT NULL CHECK (funding_path IN ('fund_and_grow', 'income_share', 'first_refusal')),
  amount INTEGER NOT NULL DEFAULT 1000,
  status TEXT NOT NULL DEFAULT 'committed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.funding_commitments ENABLE ROW LEVEL SECURITY;

-- Anyone can view commitments
CREATE POLICY "Anyone can view funding commitments" ON public.funding_commitments
  FOR SELECT USING (true);

-- Authenticated users can create commitments
CREATE POLICY "Authenticated users can create commitments" ON public.funding_commitments
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = funder_user_id);

-- Enable realtime for builder updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.builder_updates;
