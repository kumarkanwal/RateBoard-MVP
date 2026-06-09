/**
 * One-off data alignment script.
 * Updates the JB Brokers broker row with real contact info and replaces the
 * product list with the correct catalogue from the design reference.
 *
 * Run from backend/:  node scripts/update-jb-data.js
 */
require('dotenv').config();
const supabase = require('../src/config/db');

const BROKER_ID = 'a1b2c3d4-0000-0000-0000-000000000001';

// Real JB Brokers contact info (matches frontend config.js BROKER)
const BROKER = {
  phone:      '0305 3505722',
  whatsapp:   '923053505722',
  email:      'JBBrokers223@gmail.com',
  address:    'Mohammadi Trade Tower, Karachi',
  address_ur: 'محمدی ٹریڈ ٹاور، کراچی',
};

// Correct 11-commodity catalogue (matches the design screenshot / config.js)
const PRODUCTS = [
  { name_en: 'Masoor Crimson',        name_ur: 'مسور کرمسن',        price: 11800 },
  { name_en: 'Moth Nipper',           name_ur: 'موٹھ نیپر',         price: 9200  },
  { name_en: 'Maash SQ',              name_ur: 'ماش ایس کیو',       price: 14500 },
  { name_en: 'Maash SSQ',             name_ur: 'ماش ڈبل ایس کیو',  price: 15200 },
  { name_en: 'Desi Russia',           name_ur: 'دیسی روس',          price: 8600  },
  { name_en: 'Desi No.1 Russia',      name_ur: 'دیسی نمبر۱ روس',   price: 9100  },
  { name_en: 'Yellow Peas Canada',    name_ur: 'یلو پیز کینیڈا',   price: 7400  },
  { name_en: 'Yellow Peas Russia',    name_ur: 'یلو پیز روس',       price: 7050  },
  { name_en: 'Tanzania Moong',        name_ur: 'تنزانیہ موگ',       price: 10800 },
  { name_en: 'Argentina Green Moong', name_ur: 'ارجنٹینا گرین موگ', price: 12300 },
  { name_en: 'Desi Tanzania',         name_ur: 'دیسی تنزانیہ',      price: 8900  },
].map((p, i) => ({
  ...p,
  broker_id:  BROKER_ID,
  unit:       'per 40 kg',
  sort_order: i + 1,
  is_active:  true,
}));

async function main() {
  // 1) Update broker contact info
  const { error: brokerErr } = await supabase
    .from('brokers')
    .update(BROKER)
    .eq('id', BROKER_ID);
  if (brokerErr) throw brokerErr;
  console.log('✓ Broker contact info updated');

  // 2) Replace product catalogue (delete existing, insert correct 11)
  const { error: delErr } = await supabase
    .from('products')
    .delete()
    .eq('broker_id', BROKER_ID);
  if (delErr) throw delErr;
  console.log('✓ Old products removed');

  const { data: inserted, error: insErr } = await supabase
    .from('products')
    .insert(PRODUCTS)
    .select('name_en, price, sort_order');
  if (insErr) throw insErr;
  console.log(`✓ Inserted ${inserted.length} products:`);
  inserted
    .sort((a, b) => a.sort_order - b.sort_order)
    .forEach((p) => console.log(`   ${p.sort_order}. ${p.name_en} — Rs ${p.price}`));
}

main()
  .then(() => { console.log('\nDone.'); process.exit(0); })
  .catch((err) => { console.error('FAILED:', err.message || err); process.exit(1); });
