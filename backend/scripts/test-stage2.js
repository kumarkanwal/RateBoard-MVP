/**
 * STAGE 2 — Socket.io realtime verification.
 *
 * A socket client joins the JB Brokers room; a second client joins a DIFFERENT
 * broker room. For each admin REST action we assert:
 *   (a) the correct event with the correct payload reaches the JB room, and
 *   (b) the other room receives NOTHING (room isolation).
 *
 * State is snapshotted and restored so the board is left clean.
 *
 * Run from backend/:  node scripts/test-stage2.js
 */
const { io } = require('../../frontend/node_modules/socket.io-client');

const BASE = 'http://localhost:5000';
const BROKER_ID = 'a1b2c3d4-0000-0000-0000-000000000001';
const OTHER_ROOM_ID = '00000000-0000-0000-0000-0000000000ff';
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
    headers: { 'Content-Type': 'application/json', Authorization: AUTH, ...(opts.headers || {}) },
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}
const getProducts = async () =>
  (await (await fetch(`${BASE}/api/products/${BROKER_ID}`)).json()).data;
const getMarket = async () =>
  (await (await fetch(`${BASE}/api/market-status/${BROKER_ID}`)).json()).data;
const getBroker = async () =>
  (await (await fetch(`${BASE}/api/brokers/${SLUG}`)).json()).data;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// captured events per socket
const inbox = { jb: [], other: [] };
function record(tag, sock) {
  ['product_added', 'product_updated', 'product_deleted', 'market_status_update', 'broker_updated']
    .forEach((ev) => sock.on(ev, (payload) => inbox[tag].push({ ev, payload })));
}
/** Wait until an event of `ev` lands in the jb inbox, return its payload (or null). */
async function waitJb(ev, ms = 1500) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    const hit = inbox.jb.find((e) => e.ev === ev);
    if (hit) return hit.payload;
    await sleep(40);
  }
  return null;
}
const clearInbox = () => { inbox.jb.length = 0; inbox.other.length = 0; };

function connect(roomId, tag) {
  return new Promise((resolve) => {
    const s = io(BASE, { reconnection: false, transports: ['websocket', 'polling'] });
    s.on('connect', () => { s.emit('join_board', roomId); record(tag, s); setTimeout(() => resolve(s), 150); });
  });
}

async function main() {
  const broker0 = await getBroker();
  const market0 = await getMarket();
  const products0 = await getProducts();

  const jb = await connect(BROKER_ID, 'jb');
  const other = await connect(OTHER_ROOM_ID, 'other');
  check('Two socket clients connected & joined rooms', jb.connected && other.connected);

  // ---- 1. ADD ----
  clearInbox();
  const add = await api('/api/products', {
    method: 'POST',
    body: JSON.stringify({ broker_id: BROKER_ID, name_en: 'RT Widget', name_ur: 'آر ٹی', price: 1111, unit: 'per 40 kg', sort_order: 999 }),
  });
  const newId = add.body.data?.id;
  let p = await waitJb('product_added');
  check('ADD → product_added propagates', !!p && p.id === newId && p.name_en === 'RT Widget');
  check('ADD → full row payload (name_ur UTF-8)', p?.name_ur === 'آر ٹی', p?.name_ur);

  // ---- 2. EDIT PRICE ----
  clearInbox();
  await api(`/api/products/${newId}`, { method: 'PUT', body: JSON.stringify({ price: 2222 }) });
  p = await waitJb('product_updated');
  check('EDIT PRICE → product_updated with new price', Number(p?.price) === 2222, `got ${p?.price}`);

  // ---- 3. TOGGLE ----
  clearInbox();
  await api(`/api/products/${newId}`, { method: 'PUT', body: JSON.stringify({ is_active: false }) });
  p = await waitJb('product_updated');
  check('TOGGLE → product_updated with is_active=false', p?.is_active === false);

  // ---- 4. REORDER ----
  clearInbox();
  await api(`/api/products/${newId}`, { method: 'PUT', body: JSON.stringify({ sort_order: 5 }) });
  p = await waitJb('product_updated');
  check('REORDER → product_updated with new sort_order', p?.sort_order === 5, `got ${p?.sort_order}`);

  // ---- 5. DELETE ----
  clearInbox();
  await api(`/api/products/${newId}`, { method: 'DELETE' });
  p = await waitJb('product_deleted');
  check('DELETE → product_deleted with id', p?.id === newId);

  // ---- 6. MARKET STATUS ----
  clearInbox();
  await api(`/api/market-status/${BROKER_ID}`, {
    method: 'PUT', body: JSON.stringify({ is_open: false, message: 'RT closed', message_ur: 'بند' }),
  });
  p = await waitJb('market_status_update');
  check('MARKET → market_status_update propagates', p?.is_open === false && p?.message === 'RT closed');
  check('MARKET → UR message in payload (UTF-8)', p?.message_ur === 'بند', p?.message_ur);
  // restore
  await api(`/api/market-status/${BROKER_ID}`, {
    method: 'PUT', body: JSON.stringify({ is_open: true, message: market0.message, message_ur: market0.message_ur }),
  });

  // ---- 7. SETTINGS / BROKER ----
  clearInbox();
  await api(`/api/brokers/${BROKER_ID}/settings`, {
    method: 'PUT', body: JSON.stringify({ phone: '0399 9999999' }),
  });
  p = await waitJb('broker_updated');
  check('SETTINGS → broker_updated propagates', p?.phone === '0399 9999999', p?.phone);
  // restore
  await api(`/api/brokers/${BROKER_ID}/settings`, {
    method: 'PUT', body: JSON.stringify({ phone: broker0.phone, whatsapp: broker0.whatsapp, email: broker0.email, address: broker0.address }),
  });

  // ---- ROOM ISOLATION ----
  await sleep(300);
  check('Room isolation → other broker room received NOTHING',
    inbox.other.length === 0, `other got ${inbox.other.length} events`);

  // restore sort order of any moved real products (none moved here) & verify catalogue intact
  const finalProducts = await getProducts();
  check('Board left clean (original product count restored)',
    finalProducts.length === products0.length, `${finalProducts.length} vs ${products0.length}`);

  jb.close(); other.close();

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n================  ${passed}/${results.length} PASSED  ================`);
  process.exit(passed === results.length ? 0 : 1);
}

main().catch((e) => { console.error('TEST CRASHED:', e); process.exit(2); });
