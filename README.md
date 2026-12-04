# NEXORA

A React single-page storefront with an Express API and a local SQLite database. Requires Node.js 24 or newer. The existing Vite app is retained so the project runs locally without a hosted service account.

## Run locally

1. Run `npm ci`.
2. Optionally copy `.env.example` to `.env`.
3. Run `npm run dev`.
4. Open http://127.0.0.1:5173 in your browser.

The frontend and API start together. The API uses port 3001. SQLite schema and demonstration inventory are created automatically in `data/nexora.sqlite`. This directory and environment secrets are excluded from Git.

Run `npm run build` to build the frontend. Run `npm start` to serve both the production build and API at http://127.0.0.1:3001. Run `npm test` for isolated API integration tests.

## Implemented

- Six-state CSS 3D product ring with cursor-driven rotation, vertical tilt, eased snapping, dragging, selectable cards, category controls, keyboard input and touch support. Reduced-motion mode disables cursor-following while retaining manual selection.
- Scroll-linked manifesto, opposite-direction marquees, asymmetric category bento, product rails, draggable flagship showcase, fixed-date countdown, testimonial selection and oversized footer.
- Twenty-four consumer products, INR prices, selectable configurations, galleries, zoom, search, filters, sorting, wishlist, comparison and recently viewed products.
- Shareable catalogue URLs, removable filter chips, and inventory-aware availability filters.
- Component detail pages for hardware comparison and explicit previous/next steps in the mobile PC builder.
- Account registration/login/logout, profile and address editing, password changes, account-isolated orders, saved PC builds and persistent account preferences.
- PC configuration with structured compatibility checks, unknown-data warnings, budget, search, sorting, save/load/delete, share links and JSON export.
- Cart drawer/page, authoritative server pricing, coupon validation, stock checking, atomic stock updates and idempotent order requests.
- Database-backed newsletter subscriptions with duplicate handling/unsubscribe and a saved contact inbox.

## Demonstration data and payments

The automated test suite covers account isolation, authoritative order calculations, all product variants, and all 256 offered PC configurations. Browser checks cover catalogue URL persistence, hardware comparison links, mobile filter focus, configuration selection, and stock-limited purchasing.

All inventory, prices, ratings, testimonials and service promises are demonstration data. The application does not dispatch physical products. Demo orders are explicitly unpaid.

For Razorpay test checkout, configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env` and restart the server. Only `rzp_test_` keys are accepted. The frontend then exposes the sandbox option. Payment signatures, captured amount, currency and order ownership are checked on the server. Without credentials, only the unpaid demo flow is offered. The credentialed gateway round trip cannot be verified without test credentials.

Newsletter subscriptions and support messages are saved in SQLite. Outbound email delivery requires a mail provider. Business address, phone and live support email are intentionally not invented.

The fixed launch promotion end date is `LAUNCH_END` in `src/data.js`. NEXORA10 requires a first account order of at least ₹5,000 and cannot be reused after a saved order. The timer does not restart on refresh.

## Architecture

### Extracted reference files

The visual structure now incorporates component CSS from the user-supplied extracted-site directory. `src/styles/extracted.css` contains selected original declarations, while `src/styles/reference-adapter.css` maps them to the working React pages. Inter Tight and JetBrains Mono fonts are served locally.

The extraction is partial. Its entry JavaScript contains a login/loading wrapper and lazy imports, but the main PublicApp storefront chunk is missing. The homepage combines the imported design rules with the available reference video. Authentication uses the local backend. The source login wrapper's appearance is reused without its session-monitoring and access-gate logic.

Repeat the import with `npm run reference:import -- "C:/Users/aswin/Desktop/uireverse/extracted-site"`. Original files are read only. `src/styles/reference.json` records the source stylesheet hash, origin and imported classes.

- `src/Ring.jsx` and `src/Home.jsx` contain the reference-led homepage.
- `src/nexora.css` contains the NEXORA art direction over shared responsive layout styles.
- `src/data.js` contains seed products, variants, INR pricing and compatibility rules.
- `src/Store.jsx` handles anonymous persistence, account hydration, cart and wishlist state.
- `server/index.js` creates the database schema, sessions and API routes.
- `public/assets/nexora/sources.json` records photographic provenance.

Passwords use salted scrypt hashes. Session tokens are random, stored hashed in the database, and sent through HttpOnly, SameSite cookies. Mutations validate request origins. Set `APP_ORIGIN` to the actual origin and `SECURE_COOKIES=true` behind HTTPS before hosting. SQLite suits this local build. A multi-instance deployment would need shared storage and distributed rate limits.

## Hardware data

The compatibility engine checks only available structured specifications. CPU package power is a planning estimate. Exact GPU board dimensions, PSU revision/connector inventories, installed BIOS version, memory QVL and combined radiator clearances are marked unverified where absent. A component photo can represent a product family.

Primary references include [AMD Ryzen 7600](https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600.html), [MSI B650M-A specification](https://www.msi.com/Motherboard/PRO-B650M-A-WIFI/Specification), [ASUS B650-PLUS specification](https://www.asus.com/motherboards-components/motherboards/tuf-gaming/tuf-gaming-b650-plus-wifi/techspec/), [NVIDIA RTX 4060](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4060-4060ti/), [NVIDIA RTX 4070](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/), and [Apple iPad Pro 13-inch M4](https://support.apple.com/en-ie/119891).

One 46-second Desktop reference video was available and inspected at key timeline frames. The second referenced video was not found in the supplied Desktop directory.
