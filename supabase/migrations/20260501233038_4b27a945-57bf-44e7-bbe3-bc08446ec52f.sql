-- 1. Image attachment on builder_updates
ALTER TABLE public.builder_updates ADD COLUMN IF NOT EXISTS image_url text;

-- 2. Revisions table for version history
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

CREATE POLICY "Anyone can view update revisions"
  ON public.builder_update_revisions FOR SELECT
  USING (true);

CREATE POLICY "Owners can insert their own revisions"
  ON public.builder_update_revisions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 3. Trigger: snapshot prior version on every UPDATE where content changes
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

-- 4. Storage bucket for update images (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('update-images', 'update-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view update images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'update-images');

CREATE POLICY "Authenticated users can upload to their folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'update-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own update images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'update-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own update images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'update-images' AND auth.uid()::text = (storage.foldername(name))[1]);
