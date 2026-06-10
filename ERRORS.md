# RateBoard MVP — Errors Log

## Session 1 — Phase 1 (2026-06-05)
### E001 — Write requires prior Read on existing files
**Fix:** Read empty file before Write.

---

## Session 2 — Phase 2 (2026-06-05)
### E002 — `@/` alias not resolving
**Fix:** Created `frontend/jsconfig.json` with paths.

### E003 — Google Fonts @import in CSS
**Fix:** Moved to `<link>` tags in layout.js.

### E004 — `font-ur` not a Tailwind class
**Fix:** Added `.font-ur` in `@layer utilities`.

### E005 — ChunkLoadError from `new Date()` at module level
**Root cause:** `config.js` evaluated server + client → different timestamps → hydration mismatch → chunk fails.
**Fix:** Replaced 11× `new Date().toISOString()` with `STATIC_UPDATED_AT = '2026-06-05T07:00:00.000Z'`.

### E006 — Missing `'use client'` on ProductRow, ProductCard, MarketStatusBar
**Fix:** Added `'use client'` — all components in client boundary must be marked.

---

## Session 3 — Phase 3 (2026-06-05)
### E007 — DB field shape mismatch (snake_case vs camelCase)
**Root cause:** Supabase returns `name_en`, `updated_at`; components expected `nameEn`, `updatedAt`.
**Fix:** Normalisation in ProductRow/ProductCard: `const nameEn = product.name_en ?? product.nameEn`.

---

## Session 4 — Phase 4 (2026-06-05)
_No errors — build passed clean on first attempt._

---

## Session 5 — Admin bug fixes (2026-06-08)
### E008 — Admin write requests sent without `Content-Type: application/json`
**Symptoms reported:** add product → "broker_id is required"; active toggle, price
edit, market toggle → silently failed; market message fields not saving; settings →
"Cannot coerce the result to a single JSON object"; drag-reorder not reflected on client.

**Root cause (single bug):** `apiFetch` in `frontend/src/lib/api.js` built its
fetch options as `{ headers: {Content-Type, ...opts.headers}, ...opts }`. Because
`...opts` was spread **after** the merged `headers`, and admin calls pass
`opts.headers = { Authorization }`, the spread **replaced** the whole `headers`
object — dropping `Content-Type: application/json`. Without it, Express's
`express.json()` skipped parsing, so `req.body` was `{}` on every body-carrying
admin request:
- POST /products → `broker_id` undefined → "broker_id is required" (Bug 1)
- PUT /products (is_active / price / sort_order) → empty patch → toggle/price/reorder no-op (Bugs 3, 7)
- PUT /market-status → `is_open` undefined → "is_open (boolean) is required" (Bugs 4, 5)
- PUT /brokers/:id/settings → empty/undefined update → PostgREST "Cannot coerce…" (Bug 6)

**Fix:** spread `...opts` first, then set `headers` last so the merged headers win:
```js
const res = await fetch(`${BASE_URL}${path}`, {
  ...opts,
  headers: { 'Content-Type': 'application/json', ...opts.headers },
});
```
One line fixed Bugs 1, 3, 4, 5, 6, 7.

### E009 — Bug 2 (delete) did not reproduce
DELETE /products/:id carries no request body, so the missing `Content-Type` never
affected it. Verified end-to-end: delete returns 200 and soft-deactivates. No code
change needed.

**How root cause was found:** backend verified correct via curl + browser fetch
(all endpoints worked with explicit Content-Type); the break was isolated by
capturing the live request headers in the browser preview — they showed only
`Authorization`, no `Content-Type`.

---

## Session 6 — Client board redesign (2026-06-08)
### E010 — Urdu text saved via Windows shell became "????"
**Root cause:** seeding `announcement_ur` through curl/bash on Windows mangled the
UTF-8 Urdu literal into `?` characters before it reached the DB; the client board
then rendered `????`. The font (`font-ur`) was fine — product names and footer
Urdu rendered correctly because those came from UTF-8 source files / JS strings.
**Fix:** set Urdu data through a UTF-8-safe path (browser `fetch` / a `.js` file),
never inline in a Bash/PowerShell command. Re-saved via the browser → renders
correctly. Real values are entered by the broker through the admin UI (browser →
JSON), which is UTF-8-safe.

### E011 — Supabase DDL not possible via supabase-js / no psql
**Root cause:** `@supabase/supabase-js` only does PostgREST (no `ALTER TABLE`), and
the dev box has no `psql`. Needed to add the announcement columns.
**Fix:** added `pg` (approved) and `backend/scripts/run-migration.js`, which parses
`DATABASE_URL` manually (the password contains `@`) and runs `.sql` files with SSL.

---

## Session 7 — Stage 1 verification (2026-06-09)
_No new bugs. All 8 admin actions verified PASS end-to-end (REST + client board UI
+ price_history trigger). The Session 5 apiFetch fix holds. Servers had stopped
between sessions — restarted backend (`node src/server.js`) and the preview
frontend; no code change needed._

## Session 7 — Stage 2 (Socket.io) (2026-06-09)
### E012 — Realtime events never reached clients (room name mismatch)
**Root cause:** the client joined room `board:<slug>` (`join_board(slug)`) while the
controllers emitted to `board:<broker_id>`. Different room names → every emitted
event fell on an empty room.
**Fix:** standardised on **broker_id** as the room key. The client now fetches the
broker first and joins `board:<broker.id>`; `backend/src/socket/events.js` `ROOM()`
+ `emit.js` centralise the convention so controllers and client can't drift again.

### E013 — Only price changes emitted; add/delete/settings were silent
**Root cause:** only `updateProduct` emitted (a narrow `price_update`); create,
delete, and broker-settings updates emitted nothing, so those never went live.
**Fix:** added `product_added`, `product_deleted`, `broker_updated`, and broadened
the update event to `product_updated` carrying the full row (covers price, active
toggle, reorder, rename).

### E014 — Rooms lost on reconnect / missed events while offline
**Root cause:** Socket.io drops room membership on disconnect; nothing re-joined,
and events fired while disconnected were lost.
**Fix:** the hook re-emits `join_board` on every `connect`, and calls `refetch` on
the manager's `reconnect` event to resync any state missed while offline.

## Session 7 — Stage 3 (polish + deploy prep) (2026-06-09)
### E015 — CORS would block the deployed frontend
**Root cause:** Express + Socket.io CORS only allowed `http://localhost*`. In
production the Vercel frontend origin would be rejected → all API/socket calls fail.
**Fix:** `server.js` shared `isAllowedOrigin` allows no-origin, localhost, and
`process.env.FRONTEND_URL`. Verified: localhost:3000 → 200, unknown origin →
"Not allowed by CORS".

### E016 — Stale / missing .env.example
**Root cause:** root `.env.example` had wrong PORT (4000 vs 5000), missing
`DATABASE_URL`, and listed frontend Supabase vars the app doesn't use; no per-app
examples existed.
**Fix:** refreshed root example + added `backend/.env.example` and
`frontend/.env.example` matching the real variables.

### Note — PWA without next-pwa
Built PWA by hand (manifest route + `public/sw.js` + registration component +
generated PNG icons) to avoid adding a package. Icons are generated by
`frontend/scripts/gen-icons.js` using a pure-JS zlib PNG encoder (no image lib).
