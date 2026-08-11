-- ==========================================
-- VOGUE.IX — Seed Data
-- ==========================================

-- 1. Categories
INSERT INTO public.categories (id, name, slug, parent_id, image_url, sort_order) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Women', 'women', NULL, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop', 1),
  ('c1000000-0000-0000-0000-000000000002', 'Men', 'men', NULL, 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=800&auto=format&fit=crop', 2),
  ('c1000000-0000-0000-0000-000000000003', 'Accessories', 'accessories', NULL, 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&auto=format&fit=crop', 3),
  -- Subcategories - Women
  ('c1000000-0000-0000-0000-000000000011', 'Dresses', 'women-dresses', 'c1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop', 1),
  ('c1000000-0000-0000-0000-000000000012', 'Tops', 'women-tops', 'c1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&auto=format&fit=crop', 2),
  ('c1000000-0000-0000-0000-000000000013', 'Outerwear', 'women-outerwear', 'c1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&auto=format&fit=crop', 3),
  -- Subcategories - Men
  ('c1000000-0000-0000-0000-000000000021', 'Shirts', 'men-shirts', 'c1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop', 1),
  ('c1000000-0000-0000-0000-000000000022', 'Trousers', 'men-trousers', 'c1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&auto=format&fit=crop', 2),
  ('c1000000-0000-0000-0000-000000000023', 'Outerwear', 'men-outerwear', 'c1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop', 3)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug, parent_id = EXCLUDED.parent_id,
  image_url = EXCLUDED.image_url, sort_order = EXCLUDED.sort_order;

-- 2. Products
INSERT INTO public.products (id, name, slug, description, category_id, brand, gender, material, care_instructions, base_price, compare_at_price, is_active, is_featured) VALUES
  (
    'a1000000-0000-0000-0000-000000000001',
    'Silk Slip Midi Dress',
    'silk-slip-midi-dress',
    'A minimalist 100% mulberry silk slip dress with bias-cut tailoring that drapes effortlessly. Features fine adjustable spaghetti straps and a subtle cowl neckline.',
    'c1000000-0000-0000-0000-000000000011',
    'ATELIER VOGUE',
    'women',
    '100% Mulberry Silk',
    'Dry clean only. Cool iron on reverse.',
    285.00,
    340.00,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-000000000002',
    'Oversized Double-Breasted Trench Coat',
    'oversized-double-breasted-trench-coat',
    'Crafted from water-repellent organic cotton gabardine. Features traditional storm flaps, horn buttons, a detachable waist belt, and relaxed dropped shoulders.',
    'c1000000-0000-0000-0000-000000000013',
    'VOGUE.IX STUDIO',
    'women',
    '100% Organic Cotton Gabardine',
    'Specialist dry clean.',
    420.00,
    NULL,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-000000000003',
    'Relaxed Italian Linen Shirt',
    'relaxed-italian-linen-shirt',
    'Woven from premium Italian flax linen. Cut for a relaxed silhouette with a spread collar, mother-of-pearl buttons, and a curved hem.',
    'c1000000-0000-0000-0000-000000000021',
    'MAISON ESSENTIALS',
    'men',
    '100% Italian Linen',
    'Machine wash cold gentle. Line dry in shade.',
    165.00,
    195.00,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-000000000004',
    'Pleated Tailored Trousers',
    'pleated-tailored-trousers',
    'High-waisted wool-blend trousers with double front pleats and a relaxed wide-leg taper. Features an internal waistband curtain and welt back pockets.',
    'c1000000-0000-0000-0000-000000000022',
    'VOGUE.IX STUDIO',
    'men',
    '70% Virgin Wool, 30% Recycled Polyester',
    'Dry clean only.',
    220.00,
    NULL,
    true,
    false
  ),
  (
    'a1000000-0000-0000-0000-000000000005',
    'Minimalist Leather Tote Bag',
    'minimalist-leather-tote-bag',
    'Unstructured full-grain Italian calfskin tote with raw edges and an unlined suede interior. Includes a removable matching zip pouch.',
    'c1000000-0000-0000-0000-000000000003',
    'ATELIER VOGUE',
    'unisex',
    '100% Italian Calf Leather',
    'Clean with soft leather conditioner.',
    390.00,
    450.00,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-000000000006',
    'Cashmere Crewneck Sweater',
    'cashmere-crewneck-sweater',
    'Knit from 2-ply Mongolian cashmere. Ultra-soft gauge with ribbed collar, cuffs, and hem for a timeless everyday luxury aesthetic.',
    'c1000000-0000-0000-0000-000000000012',
    'MAISON ESSENTIALS',
    'women',
    '100% Grade-A Mongolian Cashmere',
    'Hand wash cold inside out with wool detergent. Dry flat.',
    260.00,
    NULL,
    true,
    true
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug, description = EXCLUDED.description,
  category_id = EXCLUDED.category_id, brand = EXCLUDED.brand, gender = EXCLUDED.gender,
  material = EXCLUDED.material, care_instructions = EXCLUDED.care_instructions,
  base_price = EXCLUDED.base_price, compare_at_price = EXCLUDED.compare_at_price,
  is_active = EXCLUDED.is_active, is_featured = EXCLUDED.is_featured;

-- 3. Product Variants
INSERT INTO public.product_variants (id, product_id, size, color_name, color_hex, sku, stock_qty, price_override) VALUES
  -- Silk Slip Midi Dress (Black, Champagne)
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'XS', 'Midnight Black', '#0f0f0f', 'SLK-DRS-BLK-XS', 4, NULL),
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'S',  'Midnight Black', '#0f0f0f', 'SLK-DRS-BLK-S',  8, NULL),
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'M',  'Midnight Black', '#0f0f0f', 'SLK-DRS-BLK-M',  12, NULL),
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'L',  'Midnight Black', '#0f0f0f', 'SLK-DRS-BLK-L',  3, NULL),
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'S',  'Champagne',      '#f5e6d3', 'SLK-DRS-CHM-S',  6, NULL),
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000001', 'M',  'Champagne',      '#f5e6d3', 'SLK-DRS-CHM-M',  5, NULL),

  -- Trench Coat (Sand, Charcoal)
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000002', 'S',  'Sand',           '#c9b49a', 'TRN-COT-SND-S',  5, NULL),
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000002', 'M',  'Sand',           '#c9b49a', 'TRN-COT-SND-M',  9, NULL),
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000002', 'L',  'Sand',           '#c9b49a', 'TRN-COT-SND-L',  2, NULL),
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000002', 'M',  'Charcoal',       '#2b2b2b', 'TRN-COT-CHA-M',  4, NULL),

  -- Linen Shirt (White, Sky Blue)
  ('e1000000-0000-0000-0000-000000000021', 'a1000000-0000-0000-0000-000000000003', 'S',  'Optic White',    '#ffffff', 'LIN-SHR-WHT-S',  10, NULL),
  ('e1000000-0000-0000-0000-000000000022', 'a1000000-0000-0000-0000-000000000003', 'M',  'Optic White',    '#ffffff', 'LIN-SHR-WHT-M',  15, NULL),
  ('e1000000-0000-0000-0000-000000000023', 'a1000000-0000-0000-0000-000000000003', 'L',  'Optic White',    '#ffffff', 'LIN-SHR-WHT-L',  11, NULL),
  ('e1000000-0000-0000-0000-000000000024', 'a1000000-0000-0000-0000-000000000003', 'M',  'Sky Blue',       '#87ceeb', 'LIN-SHR-SKY-M',  7, NULL),

  -- Tailored Trousers (Black)
  ('e1000000-0000-0000-0000-000000000031', 'a1000000-0000-0000-0000-000000000004', 'S',  'Black',          '#111111', 'TLD-TRS-BLK-S',  6, NULL),
  ('e1000000-0000-0000-0000-000000000032', 'a1000000-0000-0000-0000-000000000004', 'M',  'Black',          '#111111', 'TLD-TRS-BLK-M',  10, NULL),
  ('e1000000-0000-0000-0000-000000000033', 'a1000000-0000-0000-0000-000000000004', 'L',  'Black',          '#111111', 'TLD-TRS-BLK-L',  4, NULL),

  -- Leather Tote Bag (Cognac, Black)
  ('e1000000-0000-0000-0000-000000000041', 'a1000000-0000-0000-0000-000000000005', 'OS', 'Cognac Leather', '#964b00', 'LTH-TOT-COG-OS', 7, NULL),
  ('e1000000-0000-0000-0000-000000000042', 'a1000000-0000-0000-0000-000000000005', 'OS', 'Nero Black',     '#0a0a0a', 'LTH-TOT-BLK-OS', 5, NULL),

  -- Cashmere Sweater (Oatmeal, Slate)
  ('e1000000-0000-0000-0000-000000000051', 'a1000000-0000-0000-0000-000000000006', 'S',  'Oatmeal',        '#d3c5b4', 'CSH-SWT-OAT-S',  8, NULL),
  ('e1000000-0000-0000-0000-000000000052', 'a1000000-0000-0000-0000-000000000006', 'M',  'Oatmeal',        '#d3c5b4', 'CSH-SWT-OAT-M',  12, NULL),
  ('e1000000-0000-0000-0000-000000000053', 'a1000000-0000-0000-0000-000000000006', 'L',  'Slate Grey',     '#708090', 'CSH-SWT-SLT-L',  3, NULL)
ON CONFLICT (id) DO UPDATE SET
  product_id = EXCLUDED.product_id, size = EXCLUDED.size, color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex, sku = EXCLUDED.sku, stock_qty = EXCLUDED.stock_qty,
  price_override = EXCLUDED.price_override;

-- 4. Product Images
-- Remove any stale rows from earlier seed revisions that are no longer part of this list
DELETE FROM public.product_images WHERE id = 'b1000000-0000-0000-0000-000000000002';

INSERT INTO public.product_images (id, product_id, storage_path, alt_text, color_name, sort_order, is_primary) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1594019739447-6c8a1d744d61?w=1000&auto=format&fit=crop', 'Silk Slip Midi Dress in Midnight Black - Front', 'Midnight Black', 1, true),
  ('b1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=1000&auto=format&fit=crop', 'Oversized Trench Coat in Sand', 'Sand', 1, true),
  ('b1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=1000&auto=format&fit=crop', 'Relaxed Italian Linen Shirt - Front', 'Optic White', 1, true),
  ('b1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000004', 'https://images.unsplash.com/photo-1784817552684-ab405058a2f0?w=1000&auto=format&fit=crop', 'Pleated Tailored Trousers', 'Black', 1, true),
  ('b1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000005', 'https://images.unsplash.com/photo-1691480250099-a63081ecfcb8?w=1000&auto=format&fit=crop', 'Minimalist Leather Tote Bag in Cognac', 'Cognac Leather', 1, true),
  ('b1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000006', 'https://images.unsplash.com/photo-1444097315577-49429a8b6224?w=1000&auto=format&fit=crop', 'Cashmere Crewneck Sweater in Oatmeal', 'Oatmeal', 1, true)
ON CONFLICT (id) DO UPDATE SET
  product_id = EXCLUDED.product_id, storage_path = EXCLUDED.storage_path, alt_text = EXCLUDED.alt_text,
  color_name = EXCLUDED.color_name, sort_order = EXCLUDED.sort_order, is_primary = EXCLUDED.is_primary;
