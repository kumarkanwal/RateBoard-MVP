# RateBoard MVP — Errors Log

## Session 1 — Phase 1 Foundation (2026-06-05)

### E001 — Write tool requires prior Read on existing files
**Fix:** Read file first even if empty; applies to all pre-existing skeleton files.

---

## Session 2 — Phase 2 Client Rate Board (2026-06-05)

### E002 — `@/` import alias not resolving
**Fix:** Created `frontend/jsconfig.json` with `paths: { "@/*": ["./src/*"] }`.

### E003 — Google Fonts @import inside CSS caused PostCSS ordering issues
**Fix:** Moved to `<link>` tags in `layout.js`.

### E004 — `font-ur` not a Tailwind class
**Fix:** Added `.font-ur` as `@layer utilities` in globals.css.

### E005 — ChunkLoadError: new Date() at module level in config.js
**Root cause:** config.js imported by both server (SSR) and client (hydration). `new Date()` produced different values each side → React hydration mismatch → chunk failed to mount.
**Fix:** Replaced 11× `new Date().toISOString()` with a single `STATIC_UPDATED_AT` constant string. Phase 3 uses real DB timestamps; this only affected Phase 2 static data.

### E006 — Missing 'use client' on ProductRow, ProductCard, MarketStatusBar
**Fix:** Added `'use client'` directive. All components rendered exclusively inside a client boundary must be explicitly marked in Next.js 14 App Router.

---

## Session 3 — Phase 3 API (2026-06-05)

### E007 — DB field shape mismatch: API returns snake_case, components expected camelCase
**Root cause:** Supabase returns `name_en`, `name_ur`, `updated_at`; Phase 2 components were written for config.js camelCase shape (`nameEn`, `nameUr`, `updatedAt`).
**Fix:** Added normalisation in ProductRow and ProductCard:
```js
const nameEn = product.name_en ?? product.nameEn;
const nameUr = product.name_ur ?? product.nameUr;
const updatedAt = product.updated_at ?? product.updatedAt;
```
This keeps backward compatibility with static data and works with live DB data.
