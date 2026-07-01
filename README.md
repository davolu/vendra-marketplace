# Vendra — Multi-Vendor Marketplace

> **One cart. Every seller.** An Amazon-style marketplace where independent sellers reach buyers everywhere — one seamless cart, split securely across every store via Stripe Connect.

A production-grade MVP / proof-of-concept built with Next.js (App Router), TypeScript, Prisma, PostgreSQL, NextAuth and Stripe Connect.

---

## ✨ Highlights

- **Three roles, middleware-protected**: `BUYER`, `SELLER`, `ADMIN` — each with its own dashboard.
- **Full storefront**: hero, category rails, product grid, premium product detail pages, sticky filter bar, search, sorting, ratings & reviews, wishlist.
- **Multi-seller cart → split checkout**: one cart spanning many sellers; at checkout the order is split into per-seller **sub-orders**, each with its own commission + payout math.
- **Stripe Connect (test mode)**: marketplace split payments modelled as destination charges per seller with the platform commission taken as the application fee. Fully wired but **simulated** when no keys are set — flip one env var for real test-mode API calls.
- **Seller tools**: Connect-style onboarding, product & inventory management, an order queue (placed → fulfilled → shipped → delivered), and an earnings/payout dashboard.
- **Admin tools**: approve/suspend sellers, set the platform commission rate live, oversee all orders, manage categories, and see marketplace stats (GMV, commission earned, payouts, sellers, buyers, products).
- **Looks complete with zero setup**: bundled JSON seed powers the whole app in memory, so the live URL is fully populated before a database is ever attached.

## 🧱 Stack

Next.js 14 · TypeScript · Tailwind + shadcn-style UI · Prisma · PostgreSQL (Neon) · NextAuth (credentials) · Stripe Connect · lucide-react · sonner.

## 🚀 Data strategy — works with or without a database

The app has a **dual data layer** (`src/lib/store.ts`):

1. **No `DATABASE_URL`** → an in-memory store cloned from `src/data/seed-data.ts`. Every screen is fully populated; writes persist for the session (reset on cold start). Perfect for an instant demo.
2. **`DATABASE_URL` set** → Prisma + Postgres. The build runs `prisma migrate deploy` and a **guarded** `seed-if-empty` (only seeds an empty database, never overwrites real data).

Both branches return identical shapes, so UI code is agnostic.

## 🔌 What's real vs stubbed (Stripe Connect)

Everything except the outbound Stripe network call is real: cart grouping, per-seller sub-orders, commission math, application-fee split, order records and dashboards.

The single pluggable hook is `src/lib/stripe.ts`:

- `stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY)`
- When **off** (default demo): `createConnectAccount`, `createOnboardingLink` and `settlePayment` return realistic mock objects (`acct_…`, `pi_…`, `tr_…`).
- When **on**: the same functions call `stripe.accounts.create`, `stripe.accountLinks.create` and `stripe.paymentIntents.create` (destination charge + `application_fee_amount`).

No code changes are needed to go live — just set `STRIPE_SECRET_KEY`.

## 👤 Demo logins

| Role   | Email               | Password     |
|--------|---------------------|--------------|
| Buyer  | `buyer@vendra.shop` | `buyer2026`  |
| Seller | `seller@vendra.shop`| `seller2026` |
| Admin  | `admin@vendra.shop` | `admin2026`  |

(Other seller stores share the `seller2026` password — e.g. `elin@nordicnest.shop`.)

## 🛠️ Local development

```bash
npm install
cp .env.example .env.local      # optional — app runs without it
npm run dev                     # http://localhost:3000
```

To use a real database:

```bash
# set DATABASE_URL in .env.local, then:
npm run db:migrate              # prisma migrate deploy
npm run db:seed                 # force (re)seed demo data
```

## ☁️ Deploy (Vercel)

Set these environment variables in the Vercel dashboard:

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | for persistence | Neon Postgres (Vercel → Storage) |
| `DATABASE_URL_UNPOOLED` | for migrations | Neon unpooled URL |
| `NEXTAUTH_SECRET` | ✅ | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | ✅ | your production URL |
| `STRIPE_SECRET_KEY` | optional | enables real Connect test calls |

The `build` script generates the Prisma client, runs `migrate deploy` + guarded seed when a DB is present, then builds Next.

## 🗺️ Data model

`User` · `Seller` · `Category` · `Product` · `Review` · `WishlistItem` · `Order` · `SubOrder` · `OrderItem` · `Setting`

An **Order** fans out into one **SubOrder per seller**, each holding its own `subtotal`, `commissionRate`, `commissionAmount`, `sellerEarnings` and `transferRef` — the heart of the marketplace split.

---

Built as a fixed-bid proof-of-concept. © 2026 Vendra.
