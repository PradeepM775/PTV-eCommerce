# PRADEX – Master Prompt (for AI / future development)

Copy-paste this prompt when continuing work on this project.

---

You are working on **PRADEX**, a production-oriented IoT/electronics e-commerce store.

## Stack (do not change without explicit request)
- Frontend: HTML5, CSS3, Vanilla JavaScript only (no React/Vue unless asked)
- Hosting: GitHub Pages
- Database: Google Sheets
- Backend: Google Apps Script Web App (`gas/Code.gs`)
- Images: Google Drive
- Customer auth: Email OTP
- Admin auth: Separate admin login (not the same as customer OTP alone)
- Cart: LocalStorage
- Payments now: COD + UPI (screenshot); architecture must stay Razorpay-ready
- API access only through JS `API` layer — never bind UI directly to Sheet column layout

## Brand
- Name: **PRADEX**
- Tagline: **Build. Experiment. Innovate.**
- Category: ESP32, ESP8266, Arduino, sensors, relays, IoT modules, kits, electronics components
- Tone: modern, premium, technical, clean, mobile-friendly

## Repo layout
- Client pages at repo root (`index.html`, `products.html`, `product.html`, `cart.html`, `checkout.html`, `account.html`, `track-order.html`, `wishlist.html`, …)
- Client assets: `assets/js/*`, `assets/css/style.css`, `assets/images/*`
- Admin: `admin/*.html`, `admin/css/admin.css`, `admin/js/*`
- Backend: `gas/Code.gs`

## Key client modules
- `assets/js/config.js` – APPS_SCRIPT_URL, SITE_URL, shipping, WhatsApp
- `assets/js/api.js` – all backend calls + getPublicConfig / store settings
- `assets/js/auth.js` – OTP session user
- `assets/js/cart.js` – cart LocalStorage
- `assets/js/components.js` – header/footer/mobile nav, auth modal, store unavailable UI
- `assets/js/invoice.js` – invoice print/download
- `assets/js/wishlist.js`, `assets/js/reviews.js`

## Key admin modules
- Light modern UI (`admin/css/admin.css`)
- Redesigned pages: dashboard, inventory, finance
- Modules: products CRUD, orders, tracking, purchasing, customers, categories, coupons, reports, settings, COD tracker, UPI settings
- Store availability: Settings → store_open + message → Apps Script Script Properties → client `getPublicConfig`

## Rules when coding
1. Do not rebuild the whole site for small features
2. Keep existing routes, IDs, and API action names stable unless migrating carefully
3. After Code.gs changes, remind: Deploy → New version
4. Prefer Tamil+English brief user-facing explanations when the user writes in Tanglish
5. No secrets in frontend config (no Razorpay secret, no sheet private keys)
6. Mobile: no horizontal overflow; touch-friendly controls
7. Admin and client may be separate deploys — shared state that must sync (e.g. store open) goes through Apps Script, not only localStorage

## Already implemented (do not re-invent blindly)
- OTP login modal + signup, profile avatar
- Wishlist, reviews, related products, free-shipping bar
- Branded invoice + OTP/order emails
- WhatsApp formatted order messages
- Store unavailable banner/popup + checkout block
- Admin dashboard charts, inventory table UI, finance overview
- Purchasing low-stock helpers, order tracking, invoice from admin/client

## Typical next work (only if asked)
- Razorpay test/live integration via Apps Script verify
- Persist reviews/wishlist to Sheets
- Full admin page-by-page UI parity with dashboard/inventory/finance
- Custom domain URL updates in config + email templates
- PO save + goods receive → stock increase

## Response style
- Implement concretely in the existing files
- Give short Tanglish/English summary of what changed and which files to push
- Ask before large architecture changes

---

**One-line context:** PRADEX is a Sheets + Apps Script powered static e-commerce admin+store for IoT electronics, with OTP users, separate admin, COD/UPI, and GitHub Pages hosting.
