CREATE POLICY "Anyone can view approved builders"
ON public.builder_applications
FOR SELECT
USING (status = 'approved');