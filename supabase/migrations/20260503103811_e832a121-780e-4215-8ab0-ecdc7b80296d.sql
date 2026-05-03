
ALTER TABLE public.funding_commitments
  ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS stripe_checkout_session_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS platform_fee INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'usd';

CREATE INDEX IF NOT EXISTS idx_funding_commitments_pi ON public.funding_commitments(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_funding_commitments_cs ON public.funding_commitments(stripe_checkout_session_id);

-- Allow service role (used by webhook) to update commitment status. Existing RLS already
-- restricts client UPDATE access; this policy lets edge functions running with service role
-- (which bypasses RLS) plus a permissive UPDATE for the webhook to flip status fields.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='funding_commitments' AND policyname='Service can update commitments'
  ) THEN
    CREATE POLICY "Service can update commitments"
      ON public.funding_commitments
      FOR UPDATE
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
