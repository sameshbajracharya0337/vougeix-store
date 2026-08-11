-- ==========================================
-- VOGUE.IX — Demo Reviewer Accounts + Reviews
-- ==========================================
-- These accounts exist only to be review authors for the demo catalog.
-- They are inserted directly into auth.users (bypassing the signup API) and
-- are NOT meant to be logged into — no auth.identities row is created, so
-- password sign-in will not work for them. The handle_new_user trigger
-- auto-creates a matching public.profiles row for each.

-- 1. Demo reviewer accounts
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token
) VALUES
  ('00000000-0000-0000-0000-000000000000', 'd1000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'elena.marsh@example.com',    crypt('not-a-real-login', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Elena Marsh"}',    now(), now(), '', ''),
  ('00000000-0000-0000-0000-000000000000', 'd1000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'james.okafor@example.com',    crypt('not-a-real-login', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"James Okafor"}',   now(), now(), '', ''),
  ('00000000-0000-0000-0000-000000000000', 'd1000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'priya.nandan@example.com',    crypt('not-a-real-login', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Priya Nandan"}',   now(), now(), '', ''),
  ('00000000-0000-0000-0000-000000000000', 'd1000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'sofia.lindqvist@example.com', crypt('not-a-real-login', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sofia Lindqvist"}',now(), now(), '', ''),
  ('00000000-0000-0000-0000-000000000000', 'd1000000-0000-0000-0000-000000000005', 'authenticated', 'authenticated', 'marcus.webb@example.com',     crypt('not-a-real-login', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Marcus Webb"}',    now(), now(), '', '')
ON CONFLICT (id) DO NOTHING;

-- 2. Reviews for the existing 6 products
INSERT INTO public.reviews (id, product_id, user_id, rating, title, comment, is_verified_purchase, is_visible, created_at) VALUES
  ('f1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 5, 'Drapes beautifully', 'The silk quality is exceptional — falls perfectly and doesn''t cling. Sized true to fit. Wore it to a dinner and got so many compliments.', true, true, now() - interval '18 days'),
  ('f1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000002', 4, 'Lovely but delicate', 'Beautiful dress, exactly as pictured. Just be careful — it snags easily so handle with care. Dry cleaning only is a bit of a hassle but worth it.', true, true, now() - interval '9 days'),
  ('f1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000003', 5, 'Perfect autumn staple', 'This coat is incredibly well made. The gabardine is substantial without being heavy, and the belt gives a great silhouette. Runs slightly oversized as described.', true, true, now() - interval '25 days'),
  ('f1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000004', 5, 'Great everyday linen shirt', 'Soft, breathable, and the relaxed cut is exactly what I wanted. Held up well after several washes.', true, true, now() - interval '14 days'),
  ('f1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000005', 3, 'Good shirt, runs large', 'Nice fabric quality but I''d size down — the relaxed fit is more oversized than I expected on my frame.', false, true, now() - interval '5 days'),
  ('f1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000001', 4, 'Sharp tailoring', 'The pleats hold their shape nicely and the wool blend feels premium. A great smart-casual trouser.', true, true, now() - interval '11 days'),
  ('f1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000002', 5, 'Worth every penny', 'The leather is buttery soft and the raw-edge detailing looks even better in person. Fits a laptop and everyday essentials easily.', true, true, now() - interval '20 days'),
  ('f1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000003', 4, 'Beautiful bag', 'Gorgeous craftsmanship, though the unlined interior means small items sink to the bottom. Still my go-to bag now.', true, true, now() - interval '3 days'),
  ('f1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000006', 'd1000000-0000-0000-0000-000000000004', 5, 'Unbelievably soft', 'This is the softest sweater I own. True to size, and the ribbing on the cuffs/hem gives it a polished look rather than boxy.', true, true, now() - interval '16 days'),
  ('f1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000006', 'd1000000-0000-0000-0000-000000000005', 5, 'Luxury for the price', 'Grade-A cashmere really does make a difference — no pilling after a month of regular wear. Hand washing is easy once you get the routine down.', true, true, now() - interval '7 days')
ON CONFLICT (id) DO UPDATE SET
  rating = EXCLUDED.rating, title = EXCLUDED.title, comment = EXCLUDED.comment,
  is_verified_purchase = EXCLUDED.is_verified_purchase, is_visible = EXCLUDED.is_visible;
