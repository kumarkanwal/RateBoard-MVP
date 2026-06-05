-- RateBoard MVP — Seed Data
-- Sample data for JB Brokers (development environment)
-- Run AFTER schema.sql

-- ─────────────────────────────────────────────
-- Broker: JB Brokers
-- ─────────────────────────────────────────────
insert into brokers (id, slug, name, name_ur, tagline, tagline_ur, phone, whatsapp, email, address, address_ur)
values (
  'a1b2c3d4-0000-0000-0000-000000000001',
  'jb-brokers',
  'JB Brokers',
  'جے بی بروکرز',
  'Pulses · Grains · Commodity Broker',
  'دالیں · اناج · اجناس بروکر',
  '+92-300-1234567',
  '923001234567',
  'jbbrokers@gmail.com',
  'Karachi Grain Market, Jodia Bazar, Karachi',
  'کراچی اناج مارکیٹ، جوڑیا بازار، کراچی'
)
on conflict (slug) do nothing;

-- ─────────────────────────────────────────────
-- Market Status: Open by default
-- ─────────────────────────────────────────────
insert into market_status (broker_id, is_open, message, message_ur)
values (
  'a1b2c3d4-0000-0000-0000-000000000001',
  true,
  'Market is open. Rates updated daily.',
  'مارکیٹ کھلی ہے۔ ریٹ روزانہ اپ ڈیٹ ہوتے ہیں۔'
)
on conflict (broker_id) do nothing;

-- ─────────────────────────────────────────────
-- Products: JB Brokers commodity list
-- Prices in PKR per 40 kg (one maund)
-- ─────────────────────────────────────────────
insert into products (broker_id, name_en, name_ur, price, unit, sort_order, is_active)
values
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Masoor Crimson',  'مسور کرمسن',            11800, 'per 40 kg', 1,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Masoor Turkey',   'مسور ترکی',              10200, 'per 40 kg', 2,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Moth Nipper',     'ماتھ نیپر',              9200,  'per 40 kg', 3,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Moth Standard',   'ماتھ اسٹینڈرڈ',          8800,  'per 40 kg', 4,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Maash SQ',        'ماش ایس کیو',            14500, 'per 40 kg', 5,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Maash SSQ',       'ماش ایس ایس کیو',        15200, 'per 40 kg', 6,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Desi Russia',     'دیسی روسیہ',             8600,  'per 40 kg', 7,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Moong Chilka',    'موٹھ چھلکا',             13500, 'per 40 kg', 8,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Chana Desi',      'چنا دیسی',               9800,  'per 40 kg', 9,  true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Chana Kabuli',    'چنا کابلی',              12400, 'per 40 kg', 10, true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Wheat Fine',      'گندم فائن',              4200,  'per 40 kg', 11, true),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Rice IRRI-6',     'چاول آئی آر آر آئی-6',  5600,  'per 40 kg', 12, true);
