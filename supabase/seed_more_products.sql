-- ==========================================
-- VOGUE.IX — Additional Products (Catalog Expansion)
-- ==========================================

-- 1. Products
INSERT INTO public.products (id, name, slug, description, category_id, brand, gender, material, care_instructions, base_price, compare_at_price, is_active, is_featured) VALUES
  (
    'a1000000-0000-0000-0000-000000000007',
    'Wrap Midi Dress',
    'wrap-midi-dress',
    'A fluid crepe wrap dress in warm mustard gold. Features a self-tie waist belt, plunging V-neckline, and a soft midi hem with a front leg slit.',
    'c1000000-0000-0000-0000-000000000011',
    'ATELIER VOGUE',
    'women',
    '95% Viscose, 5% Elastane',
    'Hand wash cold. Line dry.',
    245.00,
    NULL,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-000000000008',
    'Cotton Poplin Blouse',
    'cotton-poplin-blouse',
    'A crisp cotton poplin blouse with a pointed collar and full button placket. Tailored through the body with a slightly relaxed sleeve.',
    'c1000000-0000-0000-0000-000000000012',
    'MAISON ESSENTIALS',
    'women',
    '100% Cotton Poplin',
    'Machine wash cold. Iron on medium heat.',
    110.00,
    130.00,
    true,
    false
  ),
  (
    'a1000000-0000-0000-0000-000000000009',
    'Ribbed Knit Tank',
    'ribbed-knit-tank',
    'A fitted ribbed-knit tank with a racerback silhouette. Soft stretch fabric that layers easily under blazers or wears alone.',
    'c1000000-0000-0000-0000-000000000012',
    'VOGUE.IX STUDIO',
    'women',
    '92% Cotton, 8% Elastane',
    'Machine wash cold. Lay flat to dry.',
    68.00,
    NULL,
    true,
    false
  ),
  (
    'a1000000-0000-0000-0000-00000000000a',
    'Wool Blend Wrap Coat',
    'wool-blend-wrap-coat',
    'A camel wool-blend wrap coat with a tied fabric belt and notch collar. Structured shoulders taper into a relaxed, wrap-front body.',
    'c1000000-0000-0000-0000-000000000013',
    'ATELIER VOGUE',
    'women',
    '80% Wool, 20% Polyamide',
    'Dry clean only.',
    380.00,
    460.00,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-00000000000b',
    'Oxford Button-Down Shirt',
    'oxford-button-down-shirt',
    'A classic light-blue oxford shirt in brushed cotton. Button-down collar, box pleat back, and a tailored-but-comfortable fit.',
    'c1000000-0000-0000-0000-000000000021',
    'MAISON ESSENTIALS',
    'men',
    '100% Cotton Oxford',
    'Machine wash cold. Tumble dry low.',
    140.00,
    NULL,
    true,
    false
  ),
  (
    'a1000000-0000-0000-0000-00000000000c',
    'Straight Leg Chinos',
    'straight-leg-chinos',
    'Straight-leg cotton twill chinos with a clean, tapered break. A versatile trouser built for both desk and dinner.',
    'c1000000-0000-0000-0000-000000000022',
    'VOGUE.IX STUDIO',
    'men',
    '98% Cotton, 2% Elastane',
    'Machine wash cold. Warm iron if needed.',
    155.00,
    NULL,
    true,
    false
  ),
  (
    'a1000000-0000-0000-0000-00000000000d',
    'Quilted Bomber Jacket',
    'quilted-bomber-jacket',
    'A black quilted bomber jacket with a front zip closure, ribbed collar and cuffs, and diamond-quilted body for lightweight warmth.',
    'c1000000-0000-0000-0000-000000000023',
    'VOGUE.IX STUDIO',
    'men',
    'Shell: 100% Nylon, Fill: Recycled Polyester',
    'Machine wash cold, gentle cycle. Do not tumble dry.',
    340.00,
    395.00,
    true,
    true
  ),
  (
    'a1000000-0000-0000-0000-00000000000e',
    'Silk Twill Scarf',
    'silk-twill-scarf',
    'A lightweight silk twill scarf in a signature print. Finished with hand-rolled edges for a couture touch.',
    'c1000000-0000-0000-0000-000000000003',
    'ATELIER VOGUE',
    'unisex',
    '100% Silk Twill',
    'Dry clean only.',
    95.00,
    NULL,
    true,
    false
  ),
  (
    'a1000000-0000-0000-0000-00000000000f',
    'Aviator Sunglasses',
    'aviator-sunglasses',
    'Classic teardrop aviator sunglasses in a gold-tone frame with brown gradient lenses. Includes protective case and cleaning cloth.',
    'c1000000-0000-0000-0000-000000000003',
    'ATELIER VOGUE',
    'unisex',
    'Metal Frame, Gradient Glass Lenses',
    'Wipe clean with provided cloth.',
    175.00,
    210.00,
    true,
    true
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug, description = EXCLUDED.description,
  category_id = EXCLUDED.category_id, brand = EXCLUDED.brand, gender = EXCLUDED.gender,
  material = EXCLUDED.material, care_instructions = EXCLUDED.care_instructions,
  base_price = EXCLUDED.base_price, compare_at_price = EXCLUDED.compare_at_price,
  is_active = EXCLUDED.is_active, is_featured = EXCLUDED.is_featured;

-- 2. Product Variants
INSERT INTO public.product_variants (id, product_id, size, color_name, color_hex, sku, stock_qty, price_override) VALUES
  -- Wrap Midi Dress (Mustard Gold, Terracotta)
  ('e1000000-0000-0000-0000-000000000071', 'a1000000-0000-0000-0000-000000000007', 'XS', 'Mustard Gold', '#d4a017', 'WRP-DRS-MUS-XS', 5, NULL),
  ('e1000000-0000-0000-0000-000000000072', 'a1000000-0000-0000-0000-000000000007', 'S',  'Mustard Gold', '#d4a017', 'WRP-DRS-MUS-S',  9, NULL),
  ('e1000000-0000-0000-0000-000000000073', 'a1000000-0000-0000-0000-000000000007', 'M',  'Mustard Gold', '#d4a017', 'WRP-DRS-MUS-M',  7, NULL),
  ('e1000000-0000-0000-0000-000000000074', 'a1000000-0000-0000-0000-000000000007', 'S',  'Terracotta',   '#c1440e', 'WRP-DRS-TER-S',  4, NULL),

  -- Cotton Poplin Blouse (Optic White, Powder Blue)
  ('e1000000-0000-0000-0000-000000000081', 'a1000000-0000-0000-0000-000000000008', 'XS', 'Optic White',  '#ffffff', 'PPL-BLS-WHT-XS', 6,  NULL),
  ('e1000000-0000-0000-0000-000000000082', 'a1000000-0000-0000-0000-000000000008', 'S',  'Optic White',  '#ffffff', 'PPL-BLS-WHT-S',  10, NULL),
  ('e1000000-0000-0000-0000-000000000083', 'a1000000-0000-0000-0000-000000000008', 'M',  'Optic White',  '#ffffff', 'PPL-BLS-WHT-M',  8,  NULL),
  ('e1000000-0000-0000-0000-000000000084', 'a1000000-0000-0000-0000-000000000008', 'M',  'Powder Blue',  '#a9c6e8', 'PPL-BLS-BLU-M',  5,  NULL),

  -- Ribbed Knit Tank (Ivory, Black)
  ('e1000000-0000-0000-0000-000000000091', 'a1000000-0000-0000-0000-000000000009', 'XS', 'Ivory', '#f0ead6', 'RIB-TNK-IVR-XS', 8,  NULL),
  ('e1000000-0000-0000-0000-000000000092', 'a1000000-0000-0000-0000-000000000009', 'S',  'Ivory', '#f0ead6', 'RIB-TNK-IVR-S',  12, NULL),
  ('e1000000-0000-0000-0000-000000000093', 'a1000000-0000-0000-0000-000000000009', 'M',  'Ivory', '#f0ead6', 'RIB-TNK-IVR-M',  10, NULL),
  ('e1000000-0000-0000-0000-000000000094', 'a1000000-0000-0000-0000-000000000009', 'S',  'Black', '#111111', 'RIB-TNK-BLK-S',  7,  NULL),

  -- Wool Blend Wrap Coat (Camel)
  ('e1000000-0000-0000-0000-0000000000a1', 'a1000000-0000-0000-0000-00000000000a', 'S', 'Camel', '#c19a6b', 'WOL-COT-CAM-S', 3, NULL),
  ('e1000000-0000-0000-0000-0000000000a2', 'a1000000-0000-0000-0000-00000000000a', 'M', 'Camel', '#c19a6b', 'WOL-COT-CAM-M', 6, NULL),
  ('e1000000-0000-0000-0000-0000000000a3', 'a1000000-0000-0000-0000-00000000000a', 'L', 'Camel', '#c19a6b', 'WOL-COT-CAM-L', 4, NULL),

  -- Oxford Button-Down Shirt (Sky Blue, White)
  ('e1000000-0000-0000-0000-0000000000b1', 'a1000000-0000-0000-0000-00000000000b', 'S', 'Sky Blue', '#a9c6e8', 'OXF-SHR-BLU-S', 9,  NULL),
  ('e1000000-0000-0000-0000-0000000000b2', 'a1000000-0000-0000-0000-00000000000b', 'M', 'Sky Blue', '#a9c6e8', 'OXF-SHR-BLU-M', 14, NULL),
  ('e1000000-0000-0000-0000-0000000000b3', 'a1000000-0000-0000-0000-00000000000b', 'L', 'Sky Blue', '#a9c6e8', 'OXF-SHR-BLU-L', 8,  NULL),
  ('e1000000-0000-0000-0000-0000000000b4', 'a1000000-0000-0000-0000-00000000000b', 'M', 'White',    '#ffffff', 'OXF-SHR-WHT-M', 10, NULL),

  -- Straight Leg Chinos (Black, Khaki)
  ('e1000000-0000-0000-0000-0000000000c1', 'a1000000-0000-0000-0000-00000000000c', 'S', 'Black', '#111111', 'CHN-TRS-BLK-S', 7,  NULL),
  ('e1000000-0000-0000-0000-0000000000c2', 'a1000000-0000-0000-0000-00000000000c', 'M', 'Black', '#111111', 'CHN-TRS-BLK-M', 11, NULL),
  ('e1000000-0000-0000-0000-0000000000c3', 'a1000000-0000-0000-0000-00000000000c', 'L', 'Black', '#111111', 'CHN-TRS-BLK-L', 5,  NULL),
  ('e1000000-0000-0000-0000-0000000000c4', 'a1000000-0000-0000-0000-00000000000c', 'M', 'Khaki', '#c3b091', 'CHN-TRS-KHK-M', 6,  NULL),

  -- Quilted Bomber Jacket (Black)
  ('e1000000-0000-0000-0000-0000000000d1', 'a1000000-0000-0000-0000-00000000000d', 'S', 'Black', '#0d0d0d', 'QLT-BMR-BLK-S', 3, NULL),
  ('e1000000-0000-0000-0000-0000000000d2', 'a1000000-0000-0000-0000-00000000000d', 'M', 'Black', '#0d0d0d', 'QLT-BMR-BLK-M', 5, NULL),
  ('e1000000-0000-0000-0000-0000000000d3', 'a1000000-0000-0000-0000-00000000000d', 'L', 'Black', '#0d0d0d', 'QLT-BMR-BLK-L', 2, NULL),

  -- Silk Twill Scarf (Multicolor Print, Navy Print) — one size
  ('e1000000-0000-0000-0000-0000000000e1', 'a1000000-0000-0000-0000-00000000000e', 'OS', 'Multicolor Print', '#8a6d3b', 'SLK-SCF-PRT-OS', 12, NULL),
  ('e1000000-0000-0000-0000-0000000000e2', 'a1000000-0000-0000-0000-00000000000e', 'OS', 'Navy Print',       '#1c2b4a', 'SLK-SCF-NVY-OS', 8,  NULL),

  -- Aviator Sunglasses (Gold, Silver) — one size
  ('e1000000-0000-0000-0000-0000000000f1', 'a1000000-0000-0000-0000-00000000000f', 'OS', 'Gold / Brown Gradient', '#b8860b', 'AVI-SUN-GLD-OS', 15, NULL),
  ('e1000000-0000-0000-0000-0000000000f2', 'a1000000-0000-0000-0000-00000000000f', 'OS', 'Silver / Green',        '#c0c0c0', 'AVI-SUN-SLV-OS', 9,  NULL)
ON CONFLICT (id) DO UPDATE SET
  product_id = EXCLUDED.product_id, size = EXCLUDED.size, color_name = EXCLUDED.color_name,
  color_hex = EXCLUDED.color_hex, sku = EXCLUDED.sku, stock_qty = EXCLUDED.stock_qty,
  price_override = EXCLUDED.price_override;

-- 3. Product Images
INSERT INTO public.product_images (id, product_id, storage_path, alt_text, color_name, sort_order, is_primary) VALUES
  ('b1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000007', 'https://images.unsplash.com/photo-1612722432474-b971cdcea546?w=1000&auto=format&fit=crop', 'Wrap Midi Dress in Mustard Gold', 'Mustard Gold', 1, true),
  ('b1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000008', 'https://images.unsplash.com/photo-1587065465072-50c187293953?w=1000&auto=format&fit=crop', 'Cotton Poplin Blouse in Optic White', 'Optic White', 1, true),
  ('b1000000-0000-0000-0000-00000000000a', 'a1000000-0000-0000-0000-000000000009', 'https://images.unsplash.com/photo-1656525248565-a5b4901d0e96?w=1000&auto=format&fit=crop', 'Ribbed Knit Tank in Ivory', 'Ivory', 1, true),
  ('b1000000-0000-0000-0000-00000000000b', 'a1000000-0000-0000-0000-00000000000a', 'https://images.unsplash.com/photo-1633821879282-0c4e91f96232?w=1000&auto=format&fit=crop', 'Wool Blend Wrap Coat in Camel', 'Camel', 1, true),
  ('b1000000-0000-0000-0000-00000000000c', 'a1000000-0000-0000-0000-00000000000b', 'https://images.unsplash.com/photo-1770058428099-f2d64ab34006?w=1000&auto=format&fit=crop', 'Oxford Button-Down Shirt in Sky Blue', 'Sky Blue', 1, true),
  ('b1000000-0000-0000-0000-00000000000d', 'a1000000-0000-0000-0000-00000000000c', 'https://images.unsplash.com/photo-1584865288642-42078afe6942?w=1000&auto=format&fit=crop', 'Straight Leg Chinos in Black', 'Black', 1, true),
  ('b1000000-0000-0000-0000-00000000000e', 'a1000000-0000-0000-0000-00000000000d', 'https://images.unsplash.com/photo-1744838337050-608797e60e59?w=1000&auto=format&fit=crop', 'Quilted Bomber Jacket in Black', 'Black', 1, true),
  ('b1000000-0000-0000-0000-00000000000f', 'a1000000-0000-0000-0000-00000000000e', 'https://images.unsplash.com/photo-1623832101940-647285e32a58?w=1000&auto=format&fit=crop', 'Silk Twill Scarf, Multicolor Print', 'Multicolor Print', 1, true),
  ('b1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-00000000000f', 'https://images.unsplash.com/photo-1589642380614-4a8c2147b857?w=1000&auto=format&fit=crop', 'Aviator Sunglasses in Gold', 'Gold / Brown Gradient', 1, true)
ON CONFLICT (id) DO UPDATE SET
  product_id = EXCLUDED.product_id, storage_path = EXCLUDED.storage_path, alt_text = EXCLUDED.alt_text,
  color_name = EXCLUDED.color_name, sort_order = EXCLUDED.sort_order, is_primary = EXCLUDED.is_primary;
