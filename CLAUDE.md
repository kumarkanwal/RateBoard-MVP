# RateBoard MVP — Claude Instructions

## What We Are Building
A live commodity rate board SaaS. Brokers update prices, clients see them instantly.
Two screens: client rate board (public) and broker admin panel (hardcoded login).
Target market: Pakistani commodity brokers. Currency: PKR.

## Design Reference
All UI must match files in /design exactly.
- Client card view: /design/client-card-view.html
- Client list view: /design/client-list-view.html
- Admin products: /design/admin-products.html
- Admin settings: /design/admin-settings.html

Admin panel must use the same color theme as the client side.
Green primary #0f5132, gold accent #f3a712, white cards, same header style.

## Code Quality Standard
Write as a 10-year experienced senior engineer would.
- Modular: every component, service, and utility in its own file
- Single responsibility: one file does one thing
- Clean separation: UI, business logic, and data never mixed together
- Scalable: adding a feature should never require rewriting existing code
- Readable: any developer should understand any file in under 60 seconds

## Single Source of Truth
All static data, config values, constants, and copy in one file: /frontend/src/data/config.js
This includes: broker name, phone, WhatsApp, email, address, brand color, tagline, Urdu translations, product units list, plan limits, footer text, Innoventix360 branding.
If a value appears more than once in the codebase, it belongs in config.js.

## Responsive Design
Mobile first. But must work perfectly on tablet and desktop too.
Test breakpoints: 375px (mobile), 768px (tablet), 1280px (desktop).
No horizontal scroll on any device. Touch targets minimum 44px.

## Tech Stack
- Frontend: Next.js 14 App Router + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL
- Real-time: Socket.io
- Hosting: Vercel (frontend) + Railway (backend + DB)
- No auth library, hardcoded login via .env for MVP
- Database: Supabase (PostgreSQL)
- Supabase client: @supabase/supabase-js @supabase/ssr
- Use Supabase client for all database calls, not raw pg queries

## Folder Structure

/design                          → UI reference files, never modify
/frontend
/src
/app                         → Next.js pages and routing
/components
/client                    → Client rate board components
/admin                     → Admin panel components
/shared                    → Components used in both
/hooks                       → Custom React hooks
/lib                         → Utilities, helpers, socket client
/data
config.js                  → Single source of truth for all data
/styles                      → Global styles
/backend
/src
/routes                      → Express route handlers
/controllers                 → Business logic
/models                      → Database queries
/middleware                  → Auth check, error handling
/socket                      → Socket.io event handlers
/config                      → DB connection, env config
server.js                      → Entry point
/database
schema.sql                     → Full database schema
seed.sql                       → Sample data for development

## Database Schema
Tables: brokers, products, price_history, market_status
See /database/schema.sql for full schema.
Every price change must be logged to price_history automatically.
Use UUID primary keys throughout.
Use updated_at timestamps on all tables, auto-updated via trigger.

## MVP Features to Build
Client side:
- Public rate board at /b/[slug]
- List view and card view toggle saved to localStorage
- Live price updates via Socket.io, no page refresh
- Bilingual EN/UR product names displayed together
- WhatsApp button per product
- Market open/closed status bar
- Last updated timestamp per product
- Offline banner when connection lost, auto reconnect
- PWA installable (Add to Home Screen)
- Footer: Powered by Innoventix360

Admin side:
- Hardcoded login via .env credentials
- Add, edit, delete products
- Toggle product active/inactive
- Drag to reorder products
- Update price inline, one click
- Market open/closed toggle with custom message
- View toggle preference (card/list) for client side
- Settings: WhatsApp, phone, email, address
- Order notification bell (UI only for MVP, no backend)

## Error Handling
Every API call must have try/catch.
Every error must show a user-friendly message, never a raw error.
Loading states on every async action.
Empty states on every list (no products yet, no orders yet).

## Environment Variables
All secrets in .env, never hardcoded in code.
.env.example must be kept updated with every new variable added.

## Commands
Frontend: cd frontend && npm run dev
Backend: cd backend && npm run dev
Database: psql -f database/schema.sql

## Rules
- Never modify /design folder
- Never hardcode any text, number, or color outside config.js
- No new packages without confirming first
- Every component must be mobile first
- Commit message format: feat/fix/chore: short description
- After every session update ERRORS.md with any mistakes made and how they were fixed
- After every session update session-notes.md with what was built, what is broken, what is next
- Never use raw SQL queries in the app, always use Supabase client
- Never expose SUPABASE_SECRET_KEY in frontend code
- Only NEXT_PUBLIC_ variables are allowed in frontend
## Out of Scope for MVP
Stripe payments, email notifications, push notifications,
analytics dashboard, multi-user broker accounts,
custom subdomains, native mobile app, automated plan enforcement.

- Always work one phase at a time, never jump ahead to next phase without confirmation


# RateBoard MVP — Build Phases

## Phase 1 — Foundation
Next.js frontend setup, Express backend setup, PostgreSQL schema, 
config.js single source of truth, folder structure, .env.example.
No features, just working skeleton that runs without errors.

## Phase 2 — Client Rate Board (UI only)
Build the public rate board at /b/[slug] matching /design/client-list-view.html 
and /design/client-card-view.html exactly.
Static data from config.js only, no database yet.
Toggle between list and card view, save preference to localStorage.
Mobile first, responsive on all screen sizes.

## Phase 3 — Backend API + Database
Connect PostgreSQL, create all tables from schema.sql.
REST API endpoints: get products, get broker info, get market status.
Seed database with sample data from seed.sql.
Connect frontend to real API, replace static config.js data.

## Phase 4 — Admin Panel (UI only)
Build admin panel matching /design/admin-products.html 
and /design/admin-settings.html exactly.
Hardcoded login via .env credentials.
Add, edit, delete, reorder products (UI only, no backend yet).
Market open/closed toggle, settings form (UI only).

## Phase 5 — Real Time Updates
Connect Socket.io.
Broker updates price in admin → client sees it instantly, no refresh.
Market status change → client status bar updates instantly.
Test with two browser tabs open simultaneously.

## Phase 6 — Polish + Deploy
Offline banner when connection lost, auto reconnect.
PWA manifest, Add to Home Screen prompt.
Empty states, loading states, error messages on every action.
Cross device testing: 375px, 768px, 1280px.
Deploy frontend to Vercel, backend + database to Railway.
Smoke test everything on live URLs.


- At the end of every session, without being asked, update ERRORS.md and session-notes.md automatically before closing.


