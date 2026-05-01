-- Auto-approve new builder applications
ALTER TABLE public.builder_applications ALTER COLUMN status SET DEFAULT 'approved';

-- Promote existing pending records
UPDATE public.builder_applications SET status = 'approved' WHERE status = 'pending';

-- Allow builders to update their own builder_updates
CREATE POLICY "Users can update own updates"
ON public.builder_updates
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
