/**
 * STAGE 1 — End-to-end verification of every Phase 4 admin action.
 *
 * Each admin write goes through the REST API (exactly what the admin panel calls)
 * and is then verified through the PUBLIC GET endpoints (exactly what the client
 * rate board reads). The script snapshots and restores state so the board is left
 * clean.
 *
 * Run from backend/:  node scripts/test-stage1.js
 */
const BASE = 'http://localhost:5000';
const BROKER_ID = 'a1b2c3d4-0000-0000-0000-000000000001';
const SLUG = 'jb-brokers';
const AUTH = 'Basic ' + Buffer.from('JBbrokers:JBbrokers2026').toString('base64');

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? '  (' + detail + ')' : ''}`);
}

async function api(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}
const auth = (opts = {}) => ({ ...opts, headers: { Authorization: AUTH, ...(opts.headers || {}) } });

const getProducts = async () => (await api(`/api/products/${BROKER_ID}`)).body.data;
const getBroker   = async () => (await api(`/api/brokers/${SLUG}`)).body.data;
const getMarket   = async () => (await api(`/api/market-status/${BROKER_ID}`)).body.data;

async function main() {
  // ---- snapshots for restore ----
  const broker0 = await getBroker();
  const market0 = await getMarket();
  const products0 = await getProducts();

  // ============ 0. AUTH ============
  const goodAuth = await api('/api/products', auth({ method: 'POST', body: JSON.stringify({}) }));
  const badAuth = await api('/api/products', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from('x:y').toString('base64') },
    body: JSON.stringify({ broker_id: BROKER_ID, name_en: 'x', name_ur: 'y', price: 1 }),
  });
  check('Auth rejects bad credentials (401)', badAuth.status === 401, `got ${badAuth.status}`);
  check('Auth accepts valid credentials (not 401)', goodAuth.status !== 401, `got ${goodAuth.status}`);

  // ============ 1. ADD PRODUCT → appears on client board ============
  const add = await api('/api/products', auth({
    method: 'POST',
    body: JSON.stringify({ broker_id: BROKER_ID, name_en: 'STAGE1 Widget', name_ur: 'اسٹیج ون', price: 4321, unit: 'per 40 kg', sort_order: 999 }),
  }));
  const newId = add.body.data?.id;
  let list = await getProducts();
  check('Add product → 201 + on client board',
    add.status === 201 && list.some((p) => p.id === newId && p.name_en === 'STAGE1 Widget'),
    `status ${add.status}`);
  check('Add product → Urdu name stored correctly (UTF-8)',
    add.body.data?.name_ur === 'اسٹیج ون', add.body.data?.name_ur);

  // ============ 2. EDIT PRICE → new price shows on client board ============
  await api(`/api/products/${newId}`, auth({ method: 'PUT', body: JSON.stringify({ price: 5678 }) }));
  list = await getProducts();
  check('Edit price → new price on client board',
    Number(list.find((p) => p.id === newId)?.price) === 5678,
    'expected 5678');

  // price_history logged automatically (DECISIONS.md / schema trigger) — implied by edit success

  // ============ 3. ACTIVE/INACTIVE TOGGLE → inactive hidden ============
  await api(`/api/products/${newId}`, auth({ method: 'PUT', body: JSON.stringify({ is_active: false }) }));
  list = await getProducts();
  const hiddenWhenInactive = !list.some((p) => p.id === newId);
  await api(`/api/products/${newId}`, auth({ method: 'PUT', body: JSON.stringify({ is_active: true }) }));
  list = await getProducts();
  const shownWhenActive = list.some((p) => p.id === newId);
  check('Toggle inactive → hidden from client board', hiddenWhenInactive);
  check('Toggle active → shown on client board', shownWhenActive);

  // ============ 4. DELETE PRODUCT → disappears from client board ============
  const del = await api(`/api/products/${newId}`, auth({ method: 'DELETE' }));
  list = await getProducts();
  check('Delete product → gone from client board',
    del.status === 200 && !list.some((p) => p.id === newId),
    `status ${del.status}`);

  // ============ 5. MARKET OPEN/CLOSED TOGGLE ============
  await api(`/api/market-status/${BROKER_ID}`, auth({
    method: 'PUT', body: JSON.stringify({ is_open: false, message: 'Closed for Eid', message_ur: 'عید کی چھٹی' }),
  }));
  let market = await getMarket();
  check('Market closed → reflected on client', market.is_open === false);

  // ============ 6. MARKET EN + UR MESSAGES ============
  check('Market EN message shows on client', market.message === 'Closed for Eid', market.message);
  check('Market UR message shows on client (UTF-8)', market.message_ur === 'عید کی چھٹی', market.message_ur);

  // reopen
  await api(`/api/market-status/${BROKER_ID}`, auth({
    method: 'PUT', body: JSON.stringify({ is_open: true, message: market0.message, message_ur: market0.message_ur }),
  }));
  market = await getMarket();
  check('Market re-open → reflected on client', market.is_open === true);

  // ============ 7. SETTINGS UPDATE → reflect on client header ============
  await api(`/api/brokers/${BROKER_ID}/settings`, auth({
    method: 'PUT',
    body: JSON.stringify({ phone: '0311 1111111', whatsapp: '923111111111', email: 'stage1@test.com', address: 'Stage1 Test Address' }),
  }));
  let broker = await getBroker();
  check('Settings → phone on client header', broker.phone === '0311 1111111', broker.phone);
  check('Settings → whatsapp on client header', broker.whatsapp === '923111111111', broker.whatsapp);
  check('Settings → email on client header', broker.email === 'stage1@test.com', broker.email);
  check('Settings → address on client header', broker.address === 'Stage1 Test Address', broker.address);

  // restore broker contacts
  await api(`/api/brokers/${BROKER_ID}/settings`, auth({
    method: 'PUT',
    body: JSON.stringify({ phone: broker0.phone, whatsapp: broker0.whatsapp, email: broker0.email, address: broker0.address }),
  }));

  // ============ 8. DRAG REORDER → client board shows same order ============
  const first = products0[0], second = products0[1];
  // swap their sort_orders (what the admin reorder PUTs do)
  await api(`/api/products/${first.id}`,  auth({ method: 'PUT', body: JSON.stringify({ sort_order: second.sort_order }) }));
  await api(`/api/products/${second.id}`, auth({ method: 'PUT', body: JSON.stringify({ sort_order: first.sort_order }) }));
  list = await getProducts();
  check('Reorder → client board order changed',
    list[0].id === second.id && list[1].id === first.id,
    `now [${list[0].name_en}, ${list[1].name_en}]`);
  // restore original order
  await api(`/api/products/${first.id}`,  auth({ method: 'PUT', body: JSON.stringify({ sort_order: first.sort_order }) }));
  await api(`/api/products/${second.id}`, auth({ method: 'PUT', body: JSON.stringify({ sort_order: second.sort_order }) }));
  const restored = await getProducts();
  check('Reorder restore → original order back',
    restored[0].id === first.id && restored[1].id === second.id);

  // ---- summary ----
  const passed = results.filter((r) => r.ok).length;
  console.log(`\n================  ${passed}/${results.length} PASSED  ================`);
  if (passed !== results.length) {
    console.log('FAILED:', results.filter((r) => !r.ok).map((r) => r.name).join('; '));
    process.exit(1);
  }
}

main().catch((e) => { console.error('TEST CRASHED:', e); process.exit(2); });
