-- ==========================================
-- VOGUE.IX — cart_items hardening
-- ==========================================
-- 1. The app now only persists cart_items for logged-in users (guests stay
--    localStorage-only). Add the unique constraint upsert-on-login relies on.
-- 2. The original RLS policies allowed `session_id IS NOT NULL` as an
--    alternative to `auth.uid() = user_id` — since a client-supplied
--    session_id can't be verified by RLS, that clause let anyone read or
--    write ANY guest's cart row. Since guest carts are never written to
--    this table, tighten the policies to require real ownership.

ALTER TABLE public.cart_items
  ADD CONSTRAINT cart_items_user_variant_unique UNIQUE (user_id, variant_id);

DROP POLICY IF EXISTS "Cart read" ON public.cart_items;
DROP POLICY IF EXISTS "Cart insert" ON public.cart_items;
DROP POLICY IF EXISTS "Cart update" ON public.cart_items;
DROP POLICY IF EXISTS "Cart delete" ON public.cart_items;

CREATE POLICY "Cart read" ON public.cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Cart insert" ON public.cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Cart update" ON public.cart_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Cart delete" ON public.cart_items FOR DELETE USING (auth.uid() = user_id);
