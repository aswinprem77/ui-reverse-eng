# NEXORA

A premium electronics demo storefront built with React, Vite, React Router, Lucide, and Express.

Production: [nexora-ui-ten.vercel.app](https://nexora-ui-ten.vercel.app)

## Local development

Requires Node.js 24.

1. Run `npm ci`.
2. Copy `.env.example` to `.env`.
3. Run `npm run dev`.
4. Open http://127.0.0.1:5173. The API runs on port 3001.

Local development uses SQLite in `data/nexora.sqlite`. This directory is ignored.
Run `npm run build`, then `npm start` to serve the built app and API locally.
`npm run preview` previews only the static frontend; use `npm start` for account and checkout testing.

## Screens and features

- Home with an interactive six-department cylindrical carousel, keyboard/touch controls, reduced-motion support, and a pinned scroll-driven photographic spotlight.
- Shop (`/shop`) with 24 demo products, search, category URLs, sorting, filters, INR pricing, variants, and local photographs.
- New In (`/new` or `/new-in`), Offers (`/offers`), and PC Builder (`/builder` or `/pc-builder`).
- Product galleries, wishlist, comparisons, recently viewed products, bag editing, and guest browser persistence.
- PC planning with 16 component options across eight categories, power estimates, compatibility checks, saved configurations, and bag integration.
- Customer registration, login/logout, profile and address management, saved builds, order history, and account shopping preferences.
- Server-side prices, coupon eligibility, stock enforcement, atomic inventory updates, and idempotent demo orders.
- Saved newsletter subscriptions and support submissions, with honest confirmation messages.

The compact N icon and lowercase wordmark use SVG assets. Inter, Inter Tight, and JetBrains Mono are served locally; Instrument Serif loads from Google Fonts with a serif fallback. Product photo provenance is recorded in `public/assets/nexora/sources.json`.

## Verification

- `npm test`: account isolation, authentication, origin protection, authoritative totals, stock, concurrent duplicate orders, competing stock requests, catalogue variants, and all 256 offered PC configurations.
- `npx playwright install chromium`, then `npm run test:browser`: desktop/mobile routes, image loading, page bounds, footer visibility, navigation, carousel keyboard/reduced motion, spotlight completion, wishlist, and guest bag persistence.
- `npm run test:postgres`: runs the API suite in a randomly named isolated Postgres schema, which is removed afterward. Provide `DATABASE_URL_UNPOOLED` (preferred) or `DATABASE_URL`.
- `TEST_BASE_URL=https://your-domain npm run test:browser`: runs browser checks against a deployment (set environment variables using your shell's syntax).

## Vercel deployment

The linked project is `nexora-ui`. The Neon resource `nexora-database` uses the Free plan.
No paid plan is required for this configuration.

`vercel.json` builds the Vite frontend, routes `/api/*` to the Express function in `api/index.js`, and provides the SPA fallback for direct page URLs. The server exports the app without opening a listener on Vercel.

1. Authenticate with `npx vercel login` and link your project with `npx vercel link`.
2. Connect a durable Postgres database through Vercel's Neon integration. Select the Free plan if suitable, review its limits, and accept its terms. The integration supplies `DATABASE_URL`; use its pooled URL in production.
3. Set these production environment variables in Vercel:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Durable Postgres connection string; secret, backend only |
| `APP_ORIGIN` | Exact production origin, currently `https://nexora-ui-ten.vercel.app` |
| `SECURE_COOKIES` | `true`; production mode always enables Secure cookies |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Optional test credentials only; leave absent for unpaid demo orders |

4. Run the tests and `npm run build`, then deploy with `npx vercel --prod`.
5. Check the homepage, direct routes, `/api/health`, account flows, saved builds, and demo orders.

Database schema creation and inventory seeding are serialized with a Postgres advisory lock and run once per function process. Seeding inserts missing SKUs without resetting existing stock. Future schema changes should use explicit versioned migrations.
Vercel refuses to start the backend without `DATABASE_URL`; it never stores production data in an ephemeral SQLite file.
Transactions reserve one Postgres connection. User row locks serialize duplicate submissions and first-order eligibility, while conditional stock updates prevent overselling. Rate counters are stored in the shared database.

Passwords use salted scrypt hashes. Random session tokens are stored hashed and sent through HttpOnly, SameSite=Strict cookies. Mutations validate their origin. Secrets, environment files, Vercel local state, and database files are excluded from Git and uploads. Never prefix backend secrets with `VITE_`.

## Known limitations

This is a demonstration store: inventory, INR prices, reviews, promotions, and service promises are illustrative. No physical orders are dispatched, and demo orders are explicitly unpaid. Test orders consume demo inventory.

Razorpay is enabled only for configured `rzp_test_` credentials. Live payments are disabled. A credentialed gateway round trip has not been verified.

Newsletter subscriptions and support requests are saved to the database; no email provider, notification delivery, password reset email, or transactional emails are configured. Business contact details are intentionally omitted until supplied.

Hardware checks cover only represented specifications. Installed BIOS, memory QVL, exact GPU dimensions, PSU connector revisions, and combined radiator clearances can remain unverified. Wattage is a planning estimate; component photographs can represent a product family.

Free hosting/database plans have provider limits and may cold-start or suspend. The deployment does not include backups, monitoring, or a production operations SLA.
