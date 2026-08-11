-- ==========================================
-- VOGUE.IX — Customer order cancellation
-- ==========================================

-- Fix: customers could never insert their own order_status_history rows —
-- the only INSERT policy was admin-only, so Checkout.tsx's "Order placed"
-- note has been silently failing under RLS. Allow customers to insert
-- history rows for orders they own.
CREATE POLICY "Users insert own order status history" ON public.order_status_history FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
);

-- Let a customer cancel their own order while it's still pending/confirmed.
-- Implemented as a SECURITY DEFINER RPC (rather than a raw UPDATE policy) so
-- the allowed status transition can be validated server-side.
CREATE OR REPLACE FUNCTION public.cancel_order(p_order_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status public.order_status;
  v_user_id UUID;
BEGIN
  SELECT status, user_id INTO v_status, v_user_id FROM public.orders WHERE id = p_order_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Not authorized to cancel this order';
  END IF;

  IF v_status NOT IN ('pending', 'confirmed') THEN
    RAISE EXCEPTION 'This order can no longer be cancelled';
  END IF;

  UPDATE public.orders SET status = 'cancelled', updated_at = NOW() WHERE id = p_order_id;

  INSERT INTO public.order_status_history (order_id, status, note, changed_by)
  VALUES (p_order_id, 'cancelled', 'Cancelled by customer', auth.uid());
END;
$$;

GRANT EXECUTE ON FUNCTION public.cancel_order(UUID) TO authenticated;
