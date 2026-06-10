// ─────────────────────────────────────────────────────────────
// Single source of truth for all static data, branding, and
// constants. If a value appears more than once in the codebase,
// it lives here.
// ─────────────────────────────────────────────────────────────

export const BROKER = {
  name:       'JB Brokers',
  nameUr:     'جے بی بروکرز',
  slug:       'jb-brokers',
  initials:   'JB',
  tagline:    'Pulses · Grains · Commodity Broker',
  taglineUr:  'دالیں · اناج · اجناس بروکر',

  phone:      '0305 3505722',
  whatsapp:   '923053505722',       // international format, no + or spaces
  email:      'JBBrokers223@gmail.com',
  address:    'Mohammadi Trade Tower, Karachi',
  addressUr:  'محمدی ٹریڈ ٹاور، کراچی',
};

export const BRAND = {
  green:     '#0f5132',
  greenDark: '#0a3b24',
  greenMid:  '#166a40',
  gold:      '#f3a712',
  goldDark:  '#c98a0a',
  white:     '#ffffff',
  bg:        '#eef1ee',
  card:      '#ffffff',
  border:    '#dde3dd',
  text:      '#1a1a1a',
  muted:     '#6b7280',
  danger:    '#dc2626',
  dangerBg:  '#fee2e2',
  onGreen:   '#22c55e',
  off:       '#c9d0cb',
};

export const FONTS = {
  en: "'Noto Sans', system-ui, sans-serif",
  ur: "'Noto Nastaliq Urdu', serif",
};

export const UNITS = [
  'per 40 kg',
  'per kg',
  'per 50 kg',
  'per maund',
  'per quintal',
  'per ton',
];

// ── Sample products ──────────────────────────────────────────
// Used in Phase 2 (UI only). Replaced by live DB data in Phase 3.
// Matches seed.sql exactly.
//
// IMPORTANT: updatedAt must be a static string, not new Date().
// config.js is imported by both server (SSR) and client (hydration).
// Calling new Date() at module level gives different values on each
// side → React hydration mismatch → ChunkLoadError in dev mode.
const STATIC_UPDATED_AT = '2026-06-05T07:00:00.000Z';

export const SAMPLE_PRODUCTS = [
  { id: '1',  nameEn: 'Masoor Crimson',        nameUr: 'مسور کرمسن',           price: 11800, unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '2',  nameEn: 'Moth Nipper',           nameUr: 'موٹھ نیپر',            price: 9200,  unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '3',  nameEn: 'Maash SQ',              nameUr: 'ماش ایس کیو',          price: 14500, unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '4',  nameEn: 'Maash SSQ',             nameUr: 'ماش ڈبل ایس کیو',     price: 15200, unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '5',  nameEn: 'Desi Russia',           nameUr: 'دیسی روس',             price: 8600,  unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '6',  nameEn: 'Desi No.1 Russia',      nameUr: 'دیسی نمبرا روس',      price: 9100,  unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '7',  nameEn: 'Yellow Peas Canada',    nameUr: 'یلو پیز کینیڈا',      price: 7400,  unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '8',  nameEn: 'Yellow Peas Russia',    nameUr: 'یلو پیز روس',          price: 7050,  unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '9',  nameEn: 'Tanzania Moong',        nameUr: 'تنزانیہ موگ',          price: 10800, unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '10', nameEn: 'Argentina Green Moong', nameUr: 'ارجنٹینا گرین موگ',   price: 12300, unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
  { id: '11', nameEn: 'Desi Tanzania',         nameUr: 'دیسی تنزانیہ',         price: 8900,  unit: 'per 40 kg', isActive: true, updatedAt: STATIC_UPDATED_AT },
];

export const SAMPLE_MARKET_STATUS = {
  isOpen:    true,
  message:   'Market is open. Rates updated daily.',
  messageUr: 'مارکیٹ کھلی ہے۔ ریٹ روزانہ اپ ڈیٹ ہوتے ہیں۔',
};

// ── Currency ─────────────────────────────────────────────────
export const CURRENCY = {
  symbol: 'Rs',
  code:   'PKR',
};

// ── Footer ───────────────────────────────────────────────────
export const FOOTER = {
  poweredBy:    'Powered by',
  brand:        'Innoventix360',
  brandUrl:     'https://innoventix360.com',
  disclaimer:   'Indicative wholesale rates · subject to change with market.',
  disclaimerUr: 'نرخ منڈی کے مطابق تبدیل ہو سکتے ہیں۔',
  confirmNote:  'Call / WhatsApp {phone} to confirm before deal.',
};

// ── UI copy ──────────────────────────────────────────────────
export const UI = {
  whatsappMessage:   'Assalam o Alaikum! I want to inquire about the current commodity rates.',
  offlineBanner:     'No internet connection. Reconnecting…',
  emptyProducts:     'No products listed yet.',
  emptyProductsUr:   'ابھی کوئی مصنوعات درج نہیں۔',
  marketOpen:        'Market Open',
  marketClosed:      'Market Closed',
  todaysRates:       "Today's wholesale rates",
  todaysRatesTitle:  "Today's Rates",
  commodity:         'commodity',
  commodities:       'commodities',
  whatsappAsk:       'Ask',
  // Labels for the contact pills in the header
  contactWhatsApp:   'WhatsApp',
};

// ── Announcement (broker-controlled banner on the client board) ──
// Live value comes from the broker record (announcement / announcement_ur /
// announcement_active). These are the WhatsApp-inquiry settings for the banner.
export const ANNOUNCEMENT = {
  // WhatsApp message prefix used when a client taps "Ask" on the banner.
  askMessage: 'Assalam o Alaikum! I want to inquire about:',
};

// ── View mode ────────────────────────────────────────────────
export const VIEW_MODES = {
  list:       'list',
  card:       'card',
  storageKey: 'rb_view_mode',
  default:    'list',
};

// ── Admin ────────────────────────────────────────────────────
export const ADMIN = {
  loginPath:     '/admin/login',
  dashboardPath: '/admin',
  sessionKey:    'rb_admin_session',
};

// ── Plan limits ──────────────────────────────────────────────
export const PLAN_LIMITS = {
  maxProducts: 50,
  maxAdmins:   1,
};

// ── PWA / app metadata ───────────────────────────────────────
export const APP = {
  name:            'RateBoard — Live Commodity Rates',
  shortName:       'RateBoard',
  description:     'Live commodity rate board for Pakistani brokers. Prices update instantly.',
  themeColor:      BRAND.green,   // status bar / address bar tint
  backgroundColor: BRAND.green,   // splash background
};
