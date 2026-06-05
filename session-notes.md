# RateBoard MVP — Session Notes

## Session 1 — Phase 1 Foundation (2026-06-05)
- Next.js 14, Express, DB schema, seed, config.js, .env.example — all complete.

---

## Session 2 — Phase 2 Client Rate Board (2026-06-05)
- All 7 UI components built, /b/[slug] page live, static data from config.js.
- ChunkLoadError fixed: replaced new Date() at module level with STATIC_UPDATED_AT string; added 'use client' to ProductRow, ProductCard, MarketStatusBar.

---

## Session 3 — Phase 3 Backend API + DB Connection (2026-06-05)

### What Was Built

**Backend — new files:**
- `backend/src/models/brokerModel.js` — findBySlug, updateSettings (Supabase client only)
- `backend/src/models/productModel.js` — findByBroker, findById, updatePrice, create, deactivate, update
- `backend/src/models/marketModel.js` — findByBroker, upsert
- `backend/src/controllers/brokersController.js` — getBrokerBySlug, updateBrokerSettings
- `backend/src/controllers/productsController.js` — getProducts, updateProduct, createProduct, deleteProduct (emits Socket.io price_update event)
- `backend/src/controllers/marketController.js` — getMarketStatus, updateMarketStatus (emits market_status_update event)
- `backend/src/routes/brokers.js` — GET /:slug (public), PUT /:id/settings (admin)
- `backend/src/routes/products.js` — GET /:brokerId (public), POST / PUT /:id DELETE /:id (admin)
- `backend/src/routes/market.js` — GET /:brokerId (public), PUT /:brokerId (admin)

**Backend — updated:**
- `backend/src/server.js` — routes registered, removed commented stubs

**Frontend — new files:**
- `frontend/src/lib/api.js` — fetchBroker, fetchProducts, fetchMarketStatus, updateProduct, createProduct, deleteProduct, updateMarketStatus, updateBrokerSettings, makeAuthHeader
- `frontend/src/hooks/useProducts.js` — resolves slug→broker→products+marketStatus in sequence, manages loading/error state, exposes refetch() for Phase 5 Socket.io

**Frontend — updated:**
- `frontend/src/components/client/RateBoard.js` — replaced SAMPLE_ data with useProducts hook; added LoadingSkeleton, ErrorState
- `frontend/src/components/shared/Header.js` — accepts optional broker prop from API; falls back to config.js
- `frontend/src/components/client/ProductRow.js` — normalises DB snake_case (name_en) and legacy camelCase (nameEn)
- `frontend/src/components/client/ProductCard.js` — same normalisation

### Data flow
```
Browser → Next.js /b/[slug]
  → RateBoard.js → useProducts(slug)
  → api.js fetchBroker(slug)
  → GET /api/brokers/:slug
  → brokersController → brokerModel.findBySlug()
  → Supabase brokers table

  → api.js fetchProducts(brokerId)
  → GET /api/products/:brokerId
  → productsController → productModel.findByBroker()
  → Supabase products table

  → api.js fetchMarketStatus(brokerId)
  → GET /api/market-status/:brokerId
  → marketController → marketModel.findByBroker()
  → Supabase market_status table
```

### Auth flow
- PUT/POST/DELETE routes require `Authorization: Basic base64(user:pass)` header
- Checked against ADMIN_USERNAME / ADMIN_PASSWORD env vars in requireAdmin middleware
- Supabase service role key used server-side only, never exposed to browser

### What Is Broken / Not Yet Built
- Socket.io real-time price push (Phase 5) — controllers already emit events; client not yet subscribed
- Admin panel UI (Phase 4)
- Offline banner / PWA (Phase 6)

### What Is Next — Phase 4
Build the admin panel at /admin matching /design/admin-products.html and /design/admin-settings.html.
Hardcoded login, product CRUD, market status toggle, settings form.

---

## Verify Phase 3

### Prerequisites
1. Run `database/schema.sql` + `database/seed.sql` in your Supabase project
2. Fill in `backend/.env` with SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_USERNAME, ADMIN_PASSWORD
3. Fill in `frontend/.env.local` with NEXT_PUBLIC_BACKEND_URL=http://localhost:4000

### Start both servers
```bash
cd backend  && npm run dev   # → http://localhost:4000
cd frontend && npm run dev   # → http://localhost:3000
```

### Endpoints to test
```bash
# Health
curl http://localhost:4000/health

# Broker by slug
curl http://localhost:4000/api/brokers/jb-brokers

# Products (use broker UUID from step above)
curl http://localhost:4000/api/products/<broker-id>

# Market status
curl http://localhost:4000/api/market-status/<broker-id>

# Update price (admin)
curl -X PUT http://localhost:4000/api/products/<product-id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Basic $(echo -n 'admin:your_password' | base64)" \
  -d '{"price": 12500}'

# Toggle market closed (admin)
curl -X PUT http://localhost:4000/api/market-status/<broker-id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Basic $(echo -n 'admin:your_password' | base64)" \
  -d '{"is_open": false, "message": "Market closed for the day."}'

# View rate board
open http://localhost:3000/b/jb-brokers
```
