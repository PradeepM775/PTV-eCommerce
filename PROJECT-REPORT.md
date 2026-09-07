# PRADEX – Complete Project Report

**Brand:** PRADEX (formerly Pradeep Tech Verse)  
**Tagline:** Build. Experiment. Innovate.  
**Type:** IoT / Electronics / Development Boards / Sensors / Project Kits E-Commerce  
**Report date:** September 2026  

---

## 1. Architecture Overview

| Layer | Technology |
|--------|------------|
| Frontend (Client) | HTML5, CSS3, Vanilla JavaScript |
| Frontend (Admin) | HTML5, CSS3, Vanilla JavaScript (separate folder) |
| Hosting | GitHub Pages (static) |
| Database | Google Sheets |
| Backend / API | Google Apps Script (Web App) |
| Images | Google Drive |
| Auth (Customer) | Email OTP via Apps Script / MailApp |
| Auth (Admin) | Separate admin login (session in LocalStorage) |
| Cart | LocalStorage |
| Wishlist / Reviews | LocalStorage |
| Payments (current) | COD + UPI (screenshot upload flow) |
| Payments (planned) | Razorpay-ready architecture |

**Design principle:** Frontend never talks to Sheets structure directly. All data access goes through `API` JS layer → Apps Script.

---

## 2. Repository Structure

```
pradeep-tech-verse/
├── index.html, products.html, product.html, cart.html, checkout.html
├── login.html, signup.html, verify-otp.html, account.html, orders.html
├── track-order.html, wishlist.html, categories.html, contact.html, about.html
├── terms.html, privacy-policy.html, return-policy.html, shipping-policy.html
├── payment-success.html, payment-failed.html
├── assets/
│   ├── css/style.css
│   ├── js/ (config, api, auth, cart, components, utils, invoice, wishlist, reviews)
│   └── images/ (logo, favicons, hero)
├── admin/
│   ├── dashboard, products, add/edit-product, orders, order-detail
│   ├── inventory, purchasing, customers, categories, coupons
│   ├── reports, finance, settings, login
│   ├── css/admin.css
│   └── js/ (config, api, auth, utils, admin-common)
└── gas/
    ├── Code.gs          # Full backend
    └── appsscript.json
```

Client and Admin can be deployed as **same repo** or **separate repos**; they share the same Apps Script URL.

---

## 3. Client Features

### Storefront
- Modern homepage (PRADEX branding, categories, featured products, kits promo)
- Product listing with filters / search
- Product detail (gallery, qty, specs tabs)
- Related products
- Category pages
- Mobile responsive (drawer nav, bottom nav, sticky cart bar)

### Shopping
- Cart (LocalStorage) + free-shipping progress bar (₹999)
- Checkout (address, COD / UPI)
- UPI: show ID/QR, optional payment screenshot
- Order placement → Sheets + confirmation email
- Invoice download / print (clean print window)
- Order history (account)
- Track order page

### Auth & account
- Login popup on first visit (session)
- Create account + Login via Email OTP
- Profile: name, phone, address, **avatar photo**
- Wishlist (header icon + page)
- Product reviews (stars + text, LocalStorage)

### UX extras
- Store **Open / Unavailable** mode (banner + popup; checkout blocked)
- WhatsApp support links (formatted messages)
- Professional OTP + order emails (HTML templates in Apps Script)

---

## 4. Admin Features

### Light modern UI
- Shared light theme (`admin/css/admin.css`)
- Redesigned: **Dashboard**, **Inventory**, **Finance**
- Sidebar: PRADEX Admin branding

### Operations
| Module | Capability |
|--------|------------|
| Dashboard | Stats, sales chart, category/stock donuts, recent orders, low stock, quick actions |
| Products | List, add, edit, delete, images (Drive) |
| Inventory | Stats, filters, inline stock update, CSV export, pagination |
| Orders | List, detail, status, payment status, tracking, packing slip, invoice |
| Purchasing | Low-stock list, suggested qty, report |
| Customers | List / search |
| Categories | Add / edit / delete |
| Coupons | Manage (client checkout validate) |
| Finance | Revenue/expense/profit/pending, charts, COD tracker, UPI/COD settings + QR |
| Reports | Sales reports / filters |
| Settings | Store info, ship-from, OTP/WhatsApp numbers, shipping fees, **store open/closed** |

### Admin auth
- Separate login page + session (`ptv_admin_session`)
- Not the same as customer OTP login (by design)

---

## 5. Backend (Google Apps Script)

**File:** `gas/Code.gs`

### Core
- `doGet` / `doPost` JSON API
- Sheets: Products, Orders, Users, Categories, Coupons, OTP, etc.
- Header-safe writes (`appendObjectProps` / ensure headers)
- Drive upload for product images
- MailApp: OTP email, order confirmation (branded HTML)
- Script Properties: Spreadsheet ID, Drive folder ID, **store_open** status

### Notable actions
- Products CRUD, stock update  
- Orders create / status / payment / tracking / delete  
- OTP generate + verify  
- Users create / update  
- Categories, coupons  
- `getPublicConfig` / `adminSaveStoreStatus` (store availability)  
- Dashboard aggregates  

### Deploy
1. Paste Code.gs in Apps Script bound to the spreadsheet (or standalone with SPREADSHEET_ID)  
2. Set Script Properties: `SPREADSHEET_ID`, `DRIVE_FOLDER_ID`  
3. Deploy → Web App → Execute as: Me → Who has access: Anyone  
4. Copy `/exec` URL into client + admin `config.js` → `APPS_SCRIPT_URL`  
5. After every Code.gs change: **Deploy → Manage deployments → New version**

---

## 6. Configuration

### Client `assets/js/config.js` & Admin `admin/js/config.js`
- `APPS_SCRIPT_URL`
- `SITE_URL` (GitHub Pages or custom domain)
- `APP_NAME`, `TAGLINE`
- `FREE_SHIPPING_MIN` (999), `DEFAULT_SHIPPING` (49)
- `WHATSAPP`, `EMAIL`, `PHONE`
- `DEMO_MODE: false`

### Google
- Spreadsheet for all tabular data  
- Drive folder for product images  
- Gmail (script owner) sends OTP / order mails  

---

## 7. Data Flow (simplified)

```
Browser (HTML/JS)
    → API.request(action, payload)
        → Apps Script Web App
            → Google Sheets / Drive / MailApp
        ← JSON { success, message, data }
    → Render UI / LocalStorage (cart, wishlist, session)
```

---

## 8. Security Notes

- No Razorpay secret in frontend  
- Admin password should stay in Script Properties / strong admin login (not public config)  
- Customer OTP emails only  
- Store closed flag stored in Script Properties (synced client/admin)  
- GitHub Pages = public static files only  

---

## 9. Deployment Checklist

### Client (GitHub Pages)
1. Push repo  
2. Settings → Pages → branch `/` or `/docs`  
3. Custom domain optional (`www.pradeeptechverse.com`)  
4. Update `SITE_URL` + email/WhatsApp track links when domain is live  

### Admin
- Same Pages site under `/admin/` **or** separate repo  
- Open `admin/login.html`  

### Apps Script
- New version after every backend change  
- CORS handled by Web App “Anyone” access  

---

## 10. Known Limitations / Next Upgrades

| Item | Status |
|------|--------|
| Razorpay live pay | Architecture ready, not integrated |
| Reviews / Wishlist | LocalStorage only (not multi-device) |
| Store settings (UPI QR) | Mostly localStorage; store open uses Script Properties |
| Chart data | Computed from orders/products client-side |
| Scale | Sheets fine for small–medium; later Firebase/Supabase/Node |
| Multi-staff roles | Not built (single admin model) |

---

## 11. Brand

- **Name:** PRADEX  
- **Focus:** IoT components, ESP32/Arduino, sensors, modules, kits  
- **UI:** Modern, technical, light admin / polished client  

---

## 12. File Count (approx.)

- Client pages: ~25 HTML  
- Admin pages: ~18 HTML  
- Shared JS modules: ~10 client + ~5 admin  
- Backend: 1 main `Code.gs`  

---

*End of project report.*
