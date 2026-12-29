# LUXE TRESSES — International Luxury Wig E-Commerce Platform

> Portfolio Project 02 · Business Web Development  
> A production-grade full-stack luxury human hair wig storefront and operations suite replacing manual social-media enquiries with effortless online discovery, international multi-currency checkout, order tracking, and back-office management.

## Highlights

### Customer Experience
- **Luxury editorial storefront** with warm alabaster/obsidian/champagne design system, scroll-triggered reveals, silk-sheen hover polish, pauseable announcement ticker, and cohesive studio photography.
- **Full wig specification catalogue & comparison**: filter by category, texture, length, density, colour, keyword, and 24h ready-to-ship status. Compare up to 3 units side-by-side.
- **Rich Product Detail Pages (PDPs)**: interactive SKU variant selector (colour, length, density, cap size) with live stock/lead-time updates, cap size & curl length guide modal, specs/care/shipping tabs, JSON-LD `Product` schema, and verified purchase reviews.
- **Multi-currency international checkout**: USD base with live-convertible **GBP, EUR, CAD, AUD, and NGN**. Rates lock permanently at order placement.
- **International shipping & duties clarity**: country-based shipping zones clearly labeled **DDP (Duties Included)** vs **DDU (Duties on Delivery)**, plus promo codes (`WELCOME10`, `ATELIER50`).
- **Account-required checkout & order tracking**: shoppers must sign in or register before checking out (their shopping bag merges automatically and redirects straight back to `/checkout`), paired with public tracking lookup (`Order Number + Email`) and full account order history, saved addresses, and wishlist.

### Business Operations Suite (`/admin`)
- **Executive Dashboard**: live USD-equivalent revenue KPIs, AOV, pending fulfilment count, Recharts revenue-by-currency & fulfilment pipeline charts, and low-stock SKU alerts.
- **Product & Variant Matrix Management**: create new wig listings with uploaded imagery, manage `ACTIVE / DRAFT / ARCHIVED` status, and edit inline SKU stock & USD prices.
- **Order Fulfilment Pipeline**: status filtering, fraud/risk mismatch flags, carrier + tracking dispatch (triggers email preview), cancellations/refunds with automatic restocking, and internal notes.
- **Customers, Shipping Zones, Currencies, Reviews, Promo Codes & CSV Export**: full operational control with an immutable `AuditLog`.

## Tech Stack
- **Framework**: Next.js (App Router) + TypeScript + React 19
- **Styling**: Tailwind CSS v4 + custom editorial motion tokens (`prefers-reduced-motion` aware)
- **Database**: PostgreSQL 16 (Docker Compose) + Prisma ORM
- **Validation & Security**: Zod, bcryptjs, HTTP-only DB-backed sessions, strict server-side RBAC, server-recomputed pricing/totals, signed idempotent payment webhooks
- **Payments**: Stripe Checkout adapter with a signed local simulation webhook fallback when Stripe API keys are blank
- **Charts & Testing**: Recharts + Vitest

## Local Setup

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Configure environment (already generated locally in .env)
cp .env.example .env

# 3. Install dependencies, push schema & seed demo data
npm install
npx prisma generate
npx prisma db push
npm run db:seed

# 4. Run unit tests & development server
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Navigating to the Admin Dashboard
The storefront header intentionally hides admin links so shoppers only see the customer experience.

To open the operations suite:
1. Go to `/login` (e.g. `http://localhost:3001/login`) or directly to `/admin`.
2. Sign in with the admin account below — you will be redirected automatically to `/admin`.
3. From inside `/admin`, use the **Storefront** button in the top bar (or **← Back to Store** in the sidebar) to return to the customer shop anytime.

## Demo Credentials
- **Admin Dashboard (`/admin`)**: `admin@luxetresses.com` / `AdminLuxe2026!`
- **Customer Account (`/account`)**: `amara.cole@example.com` / `CustomerLuxe2026!`
- **Public Order Tracking (`/track-order`)**: `LT-2026-1002` / `maya.bennett@example.com`
- **Promo Codes**: `WELCOME10` (10% off ≥ $200 USD), `ATELIER50` ($50 off ≥ $450 USD)

