-- ==========================================
-- VOGUE.IX — Customer returns + admin customer management
-- ==========================================

-- New intermediate status: customer requests a return on a delivered order,
-- admin then approves (-> 'returned') or rejects (-> back to 'delivered').
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'return_requested';

-- Let a customer request a return on their own delivered order.
CREATE OR REPLACE FUNCTION public.request_return(p_order_id UUID, p_reason TEXT)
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
    RAISE EXCEPTION 'Not authorized to request a return for this order';
  END IF;

  IF v_status <> 'delivered' THEN
    RAISE EXCEPTION 'Only delivered orders can be returned';
  END IF;

  IF p_reason IS NULL OR length(trim(p_reason)) < 3 THEN
    RAISE EXCEPTION 'Please provide a reason for the return';
  END IF;

  UPDATE public.orders SET status = 'return_requested', updated_at = NOW() WHERE id = p_order_id;

  INSERT INTO public.order_status_history (order_id, status, note, changed_by)
  VALUES (p_order_id, 'return_requested', 'Return requested by customer: ' || trim(p_reason), auth.uid());
END;
$$;

GRANT EXECUTE ON FUNCTION public.request_return(UUID, TEXT) TO authenticated;

-- Admin customer directory: profiles + auth email + lifetime order stats in one call.
-- SECURITY DEFINER is required to read auth.users.email; the admin check inside
-- the function is the actual gate (RLS on profiles/orders would not otherwise
-- expose auth.users at all).
CREATE OR REPLACE FUNCTION public.admin_list_customers()
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  role public.user_role,
  created_at TIMESTAMPTZ,
  order_count BIGINT,
  total_spent NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.full_name,
    p.phone,
    u.email::TEXT,
    p.role,
    p.created_at,
    COUNT(o.id) AS order_count,
    COALESCE(SUM(o.total), 0) AS total_spent
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  LEFT JOIN public.orders o ON o.user_id = p.id
  GROUP BY p.id, p.full_name, p.phone, u.email, p.role, p.created_at
  ORDER BY p.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_list_customers() TO authenticated;
