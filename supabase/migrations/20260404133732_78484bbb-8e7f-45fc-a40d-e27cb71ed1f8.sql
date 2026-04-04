-- Allow users to view their own applications (by email match via auth.jwt())
CREATE POLICY "Users can view own builder applications"
ON public.builder_applications
FOR SELECT
TO authenticated
USING (email = auth.jwt()->>'email');

-- Allow users to update their own applications
CREATE POLICY "Users can update own builder applications"
ON public.builder_applications
FOR UPDATE
TO authenticated
USING (email = auth.jwt()->>'email')
WITH CHECK (email = auth.jwt()->>'email');