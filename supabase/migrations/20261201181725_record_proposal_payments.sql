-- Track manually recorded payments separately from proposal acceptance.
-- Existing accepted proposals are not backfilled as paid; accepted value is not proof of receipt.

ALTER TABLE public.prospect_proposals
  ALTER COLUMN currency DROP DEFAULT,
  ALTER COLUMN amount TYPE NUMERIC(18,3) USING amount::NUMERIC(18,3);

ALTER TABLE public.prospect_proposals
  ADD CONSTRAINT prospect_proposals_currency_code_check
  CHECK (currency ~ '^[A-Z]{3}$') NOT VALID;

ALTER TABLE public.prospect_proposals
  ADD CONSTRAINT prospect_proposals_id_user_id_key UNIQUE (id, user_id);

CREATE TABLE public.proposal_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  proposal_id UUID NOT NULL,
  amount NUMERIC(18,3) NOT NULL CHECK (amount > 0),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reference TEXT CHECK (reference IS NULL OR char_length(reference) <= 120),
  note TEXT CHECK (note IS NULL OR char_length(note) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT proposal_payments_proposal_owner_fkey
    FOREIGN KEY (proposal_id, user_id)
    REFERENCES public.prospect_proposals(id, user_id)
    ON DELETE CASCADE
);

COMMENT ON TABLE public.proposal_payments IS
  'User-entered payment receipt records; these are not payment-provider transactions or verified settlements.';
COMMENT ON COLUMN public.proposal_payments.amount IS
  'Positive amount received, in the currency of the linked proposal.';

ALTER TABLE public.proposal_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY proposal_payments_select ON public.proposal_payments
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY proposal_payments_insert ON public.proposal_payments
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.prospect_proposals p
      WHERE p.id = proposal_payments.proposal_id
        AND p.user_id = proposal_payments.user_id
        AND p.status = 'Accepted'
    )
  );

CREATE POLICY proposal_payments_update ON public.proposal_payments
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.prospect_proposals p
      WHERE p.id = proposal_payments.proposal_id
        AND p.user_id = proposal_payments.user_id
        AND p.status = 'Accepted'
    )
  );

CREATE POLICY proposal_payments_delete ON public.proposal_payments
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE INDEX idx_proposal_payments_user_received
  ON public.proposal_payments(user_id, received_at DESC);
CREATE INDEX idx_proposal_payments_proposal_received
  ON public.proposal_payments(proposal_id, received_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.proposal_payments TO authenticated;
