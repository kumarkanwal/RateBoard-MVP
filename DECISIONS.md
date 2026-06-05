# RateBoard MVP — Decisions Log

## Architecture
**Monorepo with /frontend and /backend separation**
Reason: clear boundary between Next.js and Express, easier to deploy separately to Vercel and Railway.

**Next.js App Router over Pages Router**
Reason: modern standard, better for future scaling, server components reduce client bundle size.

**Express over NestJS or Fastify**
Reason: MVP needs simplicity and speed, not enterprise structure. Can migrate later if needed.

**PostgreSQL over MongoDB**
Reason: commodity prices and orders are relational data. Schema discipline matters for financial data.

**Socket.io over raw WebSockets**
Reason: automatic reconnection, room management, fallback to polling. Saves significant build time.

## Authentication
**Hardcoded login via .env over JWT or Clerk**
Reason: MVP has one broker. Full auth system adds 2-3 days of build time with zero validation benefit.
Revisit: Phase 2 when onboarding multiple brokers.

## File Storage
**No Cloudinary for MVP**
Reason: product images and logos add complexity. Text-based rate board validates the core idea without images.
Revisit: Phase 2 after core validation.

## Payments
**Manual billing over Stripe**
Reason: MVP is free for pilot brokers. No payment flow needed until willingness to pay is confirmed.
Revisit: Phase 2.

## Hosting
**Vercel for frontend**
Reason: zero config Next.js deployment, free tier sufficient for MVP.

**Railway for backend + PostgreSQL**
Reason: single platform for API and database, simple environment variable management, free tier sufficient for MVP.

## UI
**Tailwind CSS over custom CSS**
Reason: rapid development, consistent spacing and breakpoints, easy to maintain.

**List view as default on client side**
Reason: fits more products without scrolling, faster to scan prices. Card view available via toggle.

**Admin uses same color theme as client**
Reason: consistent brand feel, single design system to maintain.

## Data
**config.js as single source of truth**
Reason: broker details, branding, and copy will change during testing. One file to update beats hunting through components.

**UUID primary keys throughout**
Reason: safe for future multi-tenant scaling, no sequential ID exposure in URLs.

**price_history logged automatically on every price change**
Reason: brokers need audit trail, clients want to see price trends. Cheap to add now, expensive to retrofit later.

## PWA
**PWA enabled from day one**
Reason: Pakistani brokers share URLs via WhatsApp. Clients install it like an app without App Store friction.

## Language
**Bilingual EN/UR displayed together, not toggled**
Reason: both broker and clients are bilingual. Showing both removes the need to toggle and feels natural.

## Out of Scope Decisions
- No client login: clients are anonymous in MVP, reduces friction to zero
- No push notifications: in-panel bell is sufficient for MVP order volume
- No analytics: manual feedback from pilot brokers is more valuable than data at this stage
- No subdomain per broker: single slug URL is sufficient for MVP