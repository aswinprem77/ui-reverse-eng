# NEXORA

NEXORA is a full-stack electronics storefront built with React, Vite, React Router, and Express. The project combines a responsive shopping interface, an interactive PC configuration workspace, customer accounts, and a database-backed demonstration checkout.

**Live application:** [nexora-ui-ten.vercel.app](https://nexora-ui-ten.vercel.app)

## Project scope

The application has five primary screens: Home, Shop, New In, PC Builder, and Offers. Product details, account management, saved builds, wishlist, comparisons, shopping bag, checkout, and order history extend those screens into a connected customer journey.

The catalogue contains 24 consumer products across six departments: Smartphones, Laptops, Headphones, Smartwatches, Tablets, and Accessories. The PC Builder provides 16 options across eight component categories. Prices and totals use INR.

This is a demonstration storefront. Orders are explicitly unpaid in demo mode, and no physical products are dispatched.

## Technology stack

| Area | Implementation |
| --- | --- |
| Frontend | React 19 with Vite 6 |
| Navigation | React Router with same-tab navigation |
| Interface | Responsive CSS, SVG branding, and Lucide icons |
| State | React context, browser persistence, and authenticated account synchronization |
| Backend | Express 5 on Node.js 24 |
| Local storage | SQLite through Node's built-in database module |
| Production storage | Neon Postgres through `pg` |
| Authentication | Salted scrypt password hashes and database-backed sessions |
| Testing | Node test runner and Playwright |
| Hosting | Vercel static frontend and an Express API function |

## Development phases

### 1. Application foundation

Development began with the Vite and React setup, the application entry point, and five primary routes. Shared header and footer components established a consistent structure across the screens.

React Router handles navigation without opening additional browser tabs. Production routing includes a fallback to the application entry document so links to nested pages work when opened directly.

### 2. Brand identity and shared navigation

The next phase established the compact N icon, lowercase wordmark, typography, spacing, borders, and lavender accents. Inter supports body text, Inter Tight supports large headings, Instrument Serif provides italic accents, and JetBrains Mono supports small labels.

The header became sticky and gained department navigation, search, wishlist, shopping bag, and account controls. New In includes an overview that opens on hover, keyboard focus, or a mobile tap. Mobile navigation uses an expandable menu.

### 3. Shared product catalogue

A common data layer was introduced for product names, descriptions, specifications, prices, availability, variants, and image paths. Reusable product cards keep pricing, wishlist controls, product links, and image proportions consistent.

The Shop screen adds category selection, keyword search, brand and specification filters, sorting, and empty states. Filter state is represented in the URL so customers can share or reopen a selection directly.

### 4. Interactive homepage carousel

The homepage introduction became a six-department cylindrical carousel with synchronized headlines, descriptions, photographs, indicators, and shopping links.

A dedicated motion hook manages eased rotation, subtle vertical tilt, dragging, touch gestures, keyboard navigation, and snapping. Reduced-motion preferences disable continuous cursor-driven movement while retaining usable department controls.

### 5. Scroll-driven product spotlight

A photographic spotlight was added with a sticky presentation beneath the header. Vertical scrolling advances a horizontal product track, with progress based on the track's measured scroll distance.

The section remains pinned until the final card can be fully viewed. Reverse scrolling moves back through the same sequence. Resize handling, keyboard controls, and a reduced-motion layout support different devices and interaction preferences.

### 6. Homepage composition and footer

The homepage was completed with service messaging, the company introduction, catalogue statistics, department cards, selected products, the spotlight, a launch promotion, service information, and demonstration testimonials.

The visual system uses a dark hero, spotlight, and footer with warm-white editorial sections between them. Footer content follows a responsive grid, and the oversized SVG wordmark scales within the viewport without clipping.

### 7. Product details and shopping state

Product pages gained image galleries, selectable configurations, specifications, availability indicators, quantity controls, and related products. A shared store synchronizes shopping bag counts, wishlist selections, comparisons, and recently viewed products.

Guest state persists in browser storage. Account hydration tracks edits by state field so a delayed response cannot overwrite a recently changed bag, wishlist, or configuration. Guest selections can follow the customer through sign-in, while account ownership controls prevent another customer's saved state from being reused.

### 8. New arrivals and promotions

New In filters the common catalogue using arrival flags and department selections. The Offers screen presents two customer promotions on a white background, with coupon codes, copy controls, eligibility conditions, and expiry details where applicable.

The shopping bag calculates a preview of eligible savings. The backend independently validates coupon eligibility and order totals before creating an order.

### 9. PC Builder

The PC Builder introduced processor, motherboard, graphics card, memory, storage, cooler, case, and power supply selections. Customers can select, replace, and remove parts while reviewing the total cost and estimated power requirement.

Compatibility checks cover the structured specifications present in the component data. Unknown checks are identified separately. The budget sidebar can open into a larger editable summary; its budget value remains synchronized and persists locally. Configurations can also be shared, exported, saved to an account, and added to the bag once complete.

### 10. Backend and customer accounts

An Express API added registration, login, logout, profile editing, address management, shopping preferences, and saved builds. Passwords use salted scrypt hashes. Random session tokens are stored as hashes and returned through HttpOnly, SameSite cookies.

Server validation, account ownership checks, mutation origin checks, and database-backed rate limits protect API operations. Production enables Secure cookies. Credentials and database files remain outside Git.

### 11. Order integrity and quality checks

Pricing, coupon validation, inventory checks, and order totals moved to the backend. Conditional stock updates and database transactions prevent overselling. Idempotency keys ensure repeated submissions return the existing order.

Validation covers concurrent submissions, competing stock requests, account isolation, variants, totals, and all 256 offered PC configurations. Browser checks exercise desktop and mobile layouts, direct routes, images, keyboard interactions, carousel controls, spotlight completion, budget editing, authentication, saved builds, and demo orders.

### 12. Production deployment and refinements

The application was prepared for Vercel with separate frontend output and API handling. A shared database adapter supports local SQLite and durable Postgres, with transaction handling appropriate to each environment.

The deployed application was checked for direct page access, account persistence, saved configurations, and unpaid checkout. Subsequent refinements improved section ordering, page-specific backgrounds, department previews, budget expansion, product artwork, and support navigation. Changes were committed incrementally and pushed to the repository.

## Application structure

| Location | Responsibility |
| --- | --- |
| `src/main.jsx` | React entry point and stylesheet imports |
| `src/App.jsx` | Routes, shared layout, page titles, and navigation effects |
| `src/components.jsx` | Header, dialogs, product cards, and reusable controls |
| `src/Home.jsx` | Homepage content and section composition |
| `src/Ring.jsx`, `src/useRingMotion.js` | Department carousel and motion behavior |
| `src/Spotlight.jsx` | Scroll-driven product presentation |
| `src/Catalogue.jsx` | Search, filters, sorting, and catalogue modes |
| `src/Shopping.jsx` | Product details, bag, checkout, comparisons, and offers |
| `src/Builder.jsx`, `src/ComponentDetail.jsx` | PC configuration and component details |
| `src/Account.jsx` | Authentication, profile, and order screens |
| `src/Store.jsx` | Guest persistence and account state synchronization |
| `src/data.js`, `src/catalog.js` | Catalogue, components, pricing, coupons, and compatibility rules |
| `src/Extras.jsx` | Footer, saved builds, recently viewed items, and support pages |
| `src/styles/` | Shared layout, motion, navigation, and page-specific themes |
| `server/index.js` | Authentication, catalogue, account, order, and support endpoints |
| `server/database.js` | SQLite/Postgres adapter and transaction handling |
| `api/index.js` | Vercel API entry |
| `public/` | Product images, fonts, and branding assets |
| `tests/` | Catalogue, API, and browser checks |

## Routes

| Screen | Path |
| --- | --- |
| Home | `/` |
| Shop | `/shop` |
| New In | `/new` or `/new-in` |
| PC Builder | `/builder` or `/pc-builder` |
| Offers | `/offers` |
| Product details | `/product/:id` |
| Component details | `/component/:id` |
| Shopping bag and checkout | `/cart`, `/checkout` |
| Wishlist and comparisons | `/wishlist`, `/compare` |
| Authentication | `/login`, `/register` |
| Account and order history | `/account`, `/orders`, `/order/:id` |
| Saved builds and recently viewed | `/saved-builds`, `/recent` |
| Company and support | `/about`, `/contact`, `/faq`, `/shipping`, `/privacy`, `/terms` |

## Run locally

Requires **Node.js 24** and npm.

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env`.
3. Start development with `npm run dev`.
4. Open http://127.0.0.1:5173.

The development command starts Vite and Express together. The API uses port 3001; Vite proxies `/api` requests to it. SQLite data is created in `data/nexora.sqlite`, which is ignored by Git.

For a local production build, run `npm run build`, then `npm start`. This serves both the built frontend and the API. `npm run preview` serves the frontend preview only.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start frontend and backend with development reload |
| `npm run server` | Start the backend in watch mode |
| `npm run build` | Generate the Vite production output |
| `npm start` | Serve the built application and API locally |
| `npm run preview` | Preview the frontend output |
| `npm test` | Run catalogue and API tests |
| `npm run test:browser` | Run Playwright browser tests |
| `npm run test:postgres` | Run the API suite against an isolated Postgres schema |

Before the first browser test, install Chromium with `npx playwright install chromium`.

Postgres tests require `DATABASE_URL_UNPOOLED` or `DATABASE_URL` in the process environment. The runner creates a randomly named test schema and removes it afterward.

To run browser tests against a deployment in PowerShell:

```powershell
$env:TEST_BASE_URL = "https://nexora-ui-ten.vercel.app"
npm run test:browser
Remove-Item Env:TEST_BASE_URL
```

Browser account tests create demonstration accounts, builds, and orders. Successful test orders consume demo inventory.

## Environment configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | Local backend port; default 3001 |
| `APP_ORIGIN` | Allowed application origin for mutation requests |
| `DATABASE_PATH` | Local SQLite location |
| `DATABASE_URL` | Durable Postgres connection string |
| `DATABASE_URL_UNPOOLED` | Direct Postgres connection for isolated integration tests |
| `SECURE_COOKIES` | Enable Secure cookies locally behind HTTPS; production always enables them |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Optional test credentials; leave absent for unpaid demo checkout |

Keep credentials in environment variables. Never prefix backend secrets with `VITE_`, because frontend environment variables can be bundled into browser code.

## Deployment

The production project is `nexora-ui`, with a Neon database named `nexora-database` on the Free plan.

`vercel.json` builds the Vite frontend, sends `/api/*` to the Express function, and handles direct application URLs. The backend exports the Express app on Vercel instead of opening a local listener.

1. Authenticate with `npx vercel login` and link the project with `npx vercel link`.
2. Connect durable Postgres storage and configure `DATABASE_URL`.
3. Set `APP_ORIGIN` to the production origin and `SECURE_COOKIES=true`.
4. Run the relevant tests and `npm run build`.
5. Deploy with `npx vercel --prod`.
6. Verify direct routes, authentication, saved builds, and demonstration checkout.

Schema creation and inventory seeding use a Postgres advisory lock. Seeding adds missing SKUs without resetting existing stock. Transactions use one reserved connection, and user row locks serialize duplicate submissions and first-order coupon eligibility.

The backend refuses to start on Vercel without `DATABASE_URL`; production never relies on an ephemeral SQLite file. Future database changes should use explicit versioned migrations.

## Current limitations

- Inventory, prices, reviews, promotions, and service commitments are demonstration data. No physical products are dispatched.
- Demo orders remain unpaid. Razorpay supports configured `rzp_test_` credentials only; live payments are disabled, and a credentialed gateway round trip has not been verified.
- Newsletter subscriptions and support submissions are saved, but outgoing email, email-based password resets, and transactional notifications are not configured.
- Business contact details must be supplied before launch.
- Hardware checks cover represented specifications. BIOS support, memory QVL, exact GPU dimensions, PSU connector revisions, and combined radiator clearances can remain unverified. Wattage is a planning estimate.
- Hosting and database plans have provider limits and may cold-start or suspend. Backups, monitoring, and a production operations SLA are not included.
