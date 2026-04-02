
ALTER TABLE public.builder_applications 
ADD COLUMN IF NOT EXISTS sector text DEFAULT null,
ADD COLUMN IF NOT EXISTS funding_path text DEFAULT null,
ADD COLUMN IF NOT EXISTS score integer DEFAULT 0;
