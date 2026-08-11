-- ==========================================
-- VOGUE.IX — Add card & PayPal as payment methods
-- ==========================================
-- UI-only additions, same as cod/bank_transfer: the customer picks one at
-- checkout and the order is recorded with payment_status 'pending'. No
-- payment gateway is integrated — no real charge is ever made.

ALTER TYPE payment_method ADD VALUE IF NOT EXISTS 'card';
ALTER TYPE payment_method ADD VALUE IF NOT EXISTS 'paypal';
