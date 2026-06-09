# RateBoard MVP — Session Notes

## Session 1 — Phase 1 Foundation (2026-06-05)
- Next.js 14, Express, DB schema, seed, config.js, .env.example — complete.

## Session 2 — Phase 2 Client Rate Board (2026-06-05)
- All 7 UI components, /b/[slug] page, static config data — complete.
- Fixes: new Date() hydration bug, missing 'use client' directives.

## Session 3 — Phase 3 Backend API + DB (2026-06-05)
- Models, controllers, routes for brokers/products/market-status — complete.
- Frontend: api.js, useProducts.js hook, RateBoard.js wired to real data.

---

## Session 4 — Phase 4 Admin Panel (2026-06-05)

### What Was Built

**Backend — new files:**
- `controllers/authController.js` — POST /api/auth/login validates .env credentials, 400ms delay on failure
- `routes/auth.js` — POST /login
- `server.js` updated — /api/auth route registered

**Frontend — new files:**
- `lib/auth.js` — saveCredentials, getAuthHeader, isAuthenticated, clearAuth; stores in localStorage + cookie
- `hooks/useAdmin.js` — checks auth on mount, fetches broker, exposes authHeader + logout
- `middleware.js` — Next.js edge middleware protects /admin/products and /admin/settings via cookie; redirects to /admin if unauthenticated
- `app/admin/layout.js` — minimal metadata wrapper
- `app/admin/page.js` — login form: calls POST /api/auth/login, stores creds, redirects to /admin/products
- `app/admin/products/page.js` — full products management page with all CRUD, market toggle, client view pref, toast system
- `app/admin/settings/page.js` — settings page with contact form
- `components/admin/MarketToggle.js` — toggle switch + EN/UR message inputs
- `components/admin/ProductForm.js` — inline add product form, 2-col grid, unit select from config
- `components/admin/ProductList.js` — drag-to-reorder (HTML5 native DnD), inline price edit, active toggle, delete
- `components/admin/SettingsForm.js` — WA, phone, email, address fields matching design

**api.js updated** — added login() function

### Features delivered
- ✅ Login page with loading + error states
- ✅ Session protection via Next.js middleware (cookie) + client-side hook (localStorage)
- ✅ Logout clears cookie + localStorage + redirects
- ✅ Products list from GET /api/products/:brokerId
- ✅ Inline price edit: click price → input → Enter/blur to save via PUT /api/products/:id
- ✅ Add product: gold button → inline form → POST /api/products
- ✅ Toggle active/inactive: toggle switch → PUT /api/products/:id
- ✅ Delete: confirm dialog → DELETE /api/products/:id
- ✅ Drag to reorder: HTML5 native DnD, updates sort_order via PUT for changed rows
- ✅ Market status toggle: open/closed + EN/UR message → PUT /api/market-status/:brokerId
- ✅ Client view preference toggle: Card Grid / List View → localStorage
- ✅ Notification bell: UI only, badge shows 0
- ✅ Settings form: WA, phone, email, address → PUT /api/brokers/:id/settings
- ✅ Toast notifications on every action
- ✅ Loading skeletons and error banners on all async operations
- ✅ All colors exact: green #0f5132, dark #0a3b24, gold #f3a712, border #dde3dd
- ✅ Admin pill badge, caution stripe, nav tabs — all matching design

### What Is Broken / Not Yet Built
- Socket.io real-time updates (Phase 5)
- PWA / offline banner (Phase 6)

---

## URLs to Test

### Admin panel
- Login:    http://localhost:3000/admin
- Products: http://localhost:3000/admin/products
- Settings: http://localhost:3000/admin/settings
- Client board: http://localhost:3000/b/jb-brokers

### Backend endpoints (port from .env, default 3002)
```bash
# Auth
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"YOUR_PW"}'

# Protected endpoint test
curl -X PUT http://localhost:3002/api/products/<id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Basic $(echo -n 'admin:YOUR_PW' | base64)" \
  -d '{"price": 12500}'

# Reject without auth
curl -X PUT http://localhost:3002/api/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"price": 12500}'
# → 401 Unauthorized
```

### What Is Next — Phase 5
Connect Socket.io.
Broker updates price in admin → client board sees it instantly, no refresh.
Market status change → client status bar updates instantly.
useProducts hook exposes refetch() — connect to socket events.

---

## Session 5 — Admin bug fixes (2026-06-08)

### What Was Fixed
One root-cause bug fixed all the body-carrying admin failures.
- **`frontend/src/lib/api.js` `apiFetch`** — `...opts` was spread after the merged
  `headers`, so admin calls (which pass `headers: { Authorization }`) lost
  `Content-Type: application/json`. Express then never parsed the body, so every
  admin POST/PUT arrived with `req.body = {}`. Fixed by spreading `...opts` first
  and setting `headers` last. See ERRORS.md E008.

### Bug status
- Bug 1 (add product "broker_id is required") — ✅ fixed (body now parsed)
- Bug 2 (delete) — ✅ already worked; DELETE has no body, never affected. No change.
- Bug 3 (active/inactive toggle) — ✅ fixed
- Bug 4 (market open/closed toggle) — ✅ fixed
- Bug 5 (market EN/UR message fields) — ✅ fixed
- Bug 6 (settings "Cannot coerce…") — ✅ fixed
- Bug 7 (reorder not on client) — ✅ fixed (sort_order now persists; client query
  in `productModel.findByBroker` already orders by `sort_order` ascending)

### How verified
Backend confirmed correct via curl + browser fetch. Reproduced the break by
capturing live request headers in the browser preview (only `Authorization`, no
`Content-Type`). After the fix, re-tested via the real admin UI: market toggle PUT
200, product toggle PUT 200 (`hadCT: true`), create 201, settings 200.

### Known follow-ups (NOT in scope of the 7 bugs — flagged for confirmation)
- **Seed/DB broker data is placeholder** (`+92-300-1234567`, `jbbrokers@gmail.com`,
  "Karachi Grain Market, Jodia Bazar") vs the real JB Brokers values in
  `config.js` (`0305 3505722`, `JBBrokers223@gmail.com`, "Mohammadi Trade Tower").
  The client board reads live DB data, so it shows the placeholders until the
  broker row is updated (can be done via the Settings page now that it works).
- **Product catalog** in seed differs from the real JB Brokers list in the design.
- **Footer** in design shows "Built with ♥ by Kanwalkumar" → should read Innoventix360.
- **Bottom announcement bar** ("All types of Kabuli Chana available") not yet built.
- **Minor:** `ProductForm` does not mark the Urdu name as required, but the backend
  requires `name_ur`; submitting without it returns "name_ur is required."
- **Minor:** admin product list uses the public `fetchProducts` (active-only), so a
  deactivated product disappears from the admin view and can't be re-activated there.

---

## Session 6 — Client board redesign to JB Brokers design (2026-06-08)

### What Was Built
Aligned the public client board (`/b/jb-brokers`) to the design screenshot.

**Database (live Supabase):**
- `backend/scripts/update-jb-data.js` — updated broker contacts to the real values
  (0305 3505722 / 923053505722 / JBBrokers223@gmail.com / Mohammadi Trade Tower) and
  replaced the product catalogue with the correct 11 commodities from the design.
- Migration 002 (`database/migration-002-announcement.sql`) — added
  `announcement`, `announcement_ur`, `announcement_active` to `brokers`.
  Applied with `backend/scripts/run-migration.js` (uses the new `pg` dep).

**Frontend:**
- `components/shared/Header.js` — richer header: logo + name + Urdu name, plus
  contact pills (gold phone, green WhatsApp, email, address). New `showContacts` prop.
- `components/client/MarketStatusBar.js` — now the dark "Today's wholesale rates"
  strip with a live date·time clock (mounts client-side to avoid hydration mismatch).
  Still reflects market open/closed (red dot + message when closed).
- `components/client/AnnouncementBar.js` (new) — green gradient banner with gold
  check tile + EN/UR text + WhatsApp "Ask"; hidden unless `announcement_active`.
- `components/shared/Footer.js` — disclaimer (EN+UR) + "Call / WhatsApp {phone} to
  confirm before deal." + "Powered by Innoventix360" (Kanwalkumar removed per request).
- `components/client/RateBoard.js` — reordered Header → status strip → chevron
  stripe; "Today's Rates · N commodities"; announcement bar after the list; footer
  now receives `broker`.
- `data/config.js` — added FOOTER.disclaimer/disclaimerUr/confirmNote, UI labels
  (todaysRates, commodities, whatsappAsk…), ANNOUNCEMENT.askMessage.

**Backend:**
- `brokerModel.findBySlug` → `select('*')` so new columns flow through.
- `brokerModel.updateSettings` allow-list + `brokersController.updateBrokerSettings`
  now accept the announcement fields. Announcement is edited via the existing
  `PUT /api/brokers/:id/settings` endpoint.

**Admin:**
- `components/admin/AnnouncementForm.js` (new) — toggle + EN/UR inputs + save.
- Wired into `app/admin/products/page.js` under the market toggle.

### New dependency
- `pg` added to `backend/package.json` (used by the migration runner; approved).

### Verified (browser preview, port 3001)
Client board matches the design: contact pills, "Today's wholesale rates" + live
date/time, chevron stripe, correct 11 products, announcement bar (EN+UR, WhatsApp
link), footer. Admin announcement editor renders pre-filled and saves (PUT 200).

### Still open / future
- Announcement edit currently lives on the Products page; could also surface on
  Settings. Admin still uses active-only product fetch (see Session 5 note).
- "Updated X min ago" line on rows is kept (design omits it; not requested removed).
